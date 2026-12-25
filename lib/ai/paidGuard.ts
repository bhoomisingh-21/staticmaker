// Protects paid image credits (OpenAI GPT Image). OpenAI only runs for the emails in OPENAI_ALLOWED_EMAILS
// (comma separated; normally just the owner) and at most OPENAI_DAILY_CAP images a day (default 20).
// Anyone else, or once the cap is hit, quietly gets the next engine (free Cloudflare / Gemini) instead.
import type { NextRequest } from "next/server";
import { COOKIE, readSession } from "@/lib/auth/session";
import type { Engine } from "./imageEngines";

const day = () => new Date().toISOString().slice(0, 10);
let count = { day: day(), n: 0 };

// Returns the engine to use, or null when only OpenAI is set up and this person may not use it
export async function safeEngine(req: NextRequest | Request, wanted: Engine, list: Engine[]): Promise<Engine | null> {
  if (wanted !== "openai") return wanted;
  const others = list.filter((e) => e !== "openai");
  const fallback = others[0] || null;
  // tolerant of quotes, spaces, semicolons and new lines in the Vercel value
  const allow = (process.env.OPENAI_ALLOWED_EMAILS || "").split(/[,;\s]+/).map((x) => x.replace(/["'<>]/g, "").trim().toLowerCase()).filter(Boolean);
  const cookie = "cookies" in req && typeof (req as NextRequest).cookies?.get === "function"
    ? (req as NextRequest).cookies.get(COOKIE)?.value
    : (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  const user = await readSession(cookie);
  const email = (user?.email || "").toLowerCase();
  if (!email || !allow.includes(email)) return fallback;
  if (count.day !== day()) count = { day: day(), n: 0 };
  const cap = Number(process.env.OPENAI_DAILY_CAP || 20);
  if (count.n >= cap) return fallback;
  count.n++;
  return "openai";
}
