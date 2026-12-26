// Server helpers shared by every free AI tool: input cleaning, the shared rules, and one wrapper that
// handles the free-run gate, errors and the "used your free run" marker.
import { NextResponse, type NextRequest } from "next/server";
import { gate, markFreeRun } from "@/lib/tools/gate";

export const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
export const list = (a: unknown, n: number, len = 160) => (Array.isArray(a) ? a : []).map((x) => clip(x, len)).filter(Boolean).slice(0, n);
export const pick = <T extends string>(v: unknown, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);

export const LANG: Record<string, string> = {
  en: "English",
  hl: "Hinglish (Hindi words in Latin letters, mixed with English, the way people text in India)",
  hi: "Hindi in Devanagari script",
};

export const RULES = `RULES:
- You're writing for an Indian D2C brand advertising on Meta (Facebook + Instagram). Use Indian context (₹, COD, festivals, city tiers, Amazon/Flipkart/Nykaa habits) where it fits.
- Never invent statistics, prices, reviews, awards or customer counts. Numbers only if the user typed them or they come from a source you found (then name the site).
- Meta ad policy: never say or imply personal attributes ("Are you overweight?", "Tired of your hair fall?"), no before/after body promises, no cure or medical claims, no fake urgency.
- Be specific and concrete. Never use these words anywhere: elevate, unlock, transform, journey, ritual, discover, seamless, game-changer.`;

// An uploaded image sent as a data URL → the shape Gemini wants (only JPEG/PNG/WebP, max ~3 MB)
export function imagePart(dataUrl: unknown): { mime: string; b64: string } | null {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
  if (!m || m[2].length > 4_000_000) return null;
  return { mime: m[1], b64: m[2] };
}

// Runs one tool request: gate → work → JSON (and remembers the free run)
export async function runTool(req: NextRequest, slug: string, work: (body: Record<string, unknown>) => Promise<unknown>) {
  const g = await gate(req, slug);
  if (!g.ok) return g.res;
  const body = ((await req.json().catch(() => null)) || {}) as Record<string, unknown>;
  try {
    const out = await work(body);
    const res = NextResponse.json(out);
    return g.anon && !(out as { offline?: boolean })?.offline ? markFreeRun(res) : res; // an unresearched answer doesn't use up the free run
  } catch (e) {
    const msg = (e as Error).message || "Something went wrong. Please try again.";
    return NextResponse.json({ error: msg }, { status: msg.startsWith("Tell us") || msg.startsWith("Upload") ? 400 : 502 });
  }
}
