// POST /api/tools/moodboard → ONE photoshoot moodboard (a 3×3 grid image) of the person's real product,
// in one of the 6 directions. Free engines only: Cloudflare FLUX.2 klein here, or free Nano Banana in the browser.
// Two boards are free without signing in; signed-in people get a fair hourly limit.
import { NextResponse, type NextRequest } from "next/server";
import { safeEngine } from "@/lib/ai/paidGuard";
import { engines, generate, type Engine } from "@/lib/ai/imageEngines";
import { resolveImage } from "@/lib/maker/serverInputs";
import { COOKIE, readSession, sign } from "@/lib/auth/session";
import { DIRECTIONS, boardPrompt } from "@/lib/tools/moodboards";
import { clip } from "@/lib/tools/common";

export const dynamic = "force-dynamic";
export const maxDuration = 120;
const FREE_BOARDS = 2, MB = "bt_mb";
const hits = new Map<string, number[]>();
const tooMany = (k: string, max: number, ms: number) => { const now = Date.now(), l = (hits.get(k) || []).filter((t) => now - t < ms); l.push(now); hits.set(k, l); if (hits.size > 5000) hits.clear(); return l.length > max; };

export async function POST(req: NextRequest) {
  const list = engines().filter((e) => e === "cloudflare"); // free tool: never the paid OpenAI / Gemini image keys
  if (!list.length) return NextResponse.json({ error: "no-engine" }, { status: 501 }); // the page then uses the free browser engine
  const user = await readSession(req.cookies.get(COOKIE)?.value);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  let used = 0;
  if (user) {
    if (tooMany(`mb:${user.email || user.phone}`, 24, 3600e3)) return NextResponse.json({ error: "You've made a lot of boards this hour. Try again a bit later." }, { status: 429 });
  } else {
    const c = req.cookies.get(MB)?.value || "", [n, sig] = c.split(".");
    used = sig && sig === (await sign(MB + n)) ? Number(n) || 0 : 0;
    if (used >= FREE_BOARDS || tooMany(`mbip:${ip}`, 4, 86400e3)) return NextResponse.json({ error: "signin", next: "/tools/moodboard" }, { status: 401 });
  }
  const b = await req.json().catch(() => ({}));
  const dir = DIRECTIONS.find((d) => d.id === b.direction);
  const look = clip(b.custom, 300) || dir?.look;
  if (!look) return NextResponse.json({ error: "Pick a direction." }, { status: 400 });
  const product = await resolveImage(b.image);
  if (!product) return NextResponse.json({ error: "Add your product photo or link first." }, { status: 400 });
  const picked = await safeEngine(req, list.includes(b.engine) ? b.engine : list[0], list); // paid OpenAI only for the owner
  if (!picked) return NextResponse.json({ error: "GPT Image only works for the emails in OPENAI_ALLOWED_EMAILS (Vercel → Settings → Environment Variables, Production). Check your sign-in email is listed exactly, then redeploy. Or pick a Free test engine." }, { status: 403 });
  const engine: Engine = picked;
  try {
    const out = await generate(engine, boardPrompt(clip(b.product, 120), look), [product], "1:1");
    const res = NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, engine: out.engine });
    if (!user) res.cookies.set(MB, `${used + 1}.${await sign(MB + (used + 1))}`, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
    return res;
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e).slice(0, 240) }, { status: 502 });
  }
}
