// POST /api/backdrop → ONE empty scene (no product in it), on the engine the user picked, at low quality.
// The person's real product cut-out is placed on it in the browser, so the product is never redrawn,
// and the same backdrop can be reused for every product (saved in their browser), so it is paid for once.
import { NextResponse } from "next/server";
import { safeEngine } from "@/lib/ai/paidGuard";
import { engines, generate, type Aspect, type Engine } from "@/lib/ai/imageEngines";
import { backdropPrompt } from "@/lib/photo/scenes";
import { guard } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  const no = guard(req, 1); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const list = engines();
  if (!list.length) return NextResponse.json({ error: "No server image engine is set up. Pick a Free test engine, or add a key in Vercel." }, { status: 501 });
  const picked = await safeEngine(req, list.includes(b.engine) ? b.engine : list[0], list);
  if (!picked) return NextResponse.json({ error: "GPT Image only works for the emails in OPENAI_ALLOWED_EMAILS (Vercel → Settings → Environment Variables)." }, { status: 403 });
  const engine: Engine = picked;
  const aspect: Aspect = ["1:1", "4:5", "9:16"].includes(b.aspect) ? b.aspect : "1:1";
  const prompt = backdropPrompt(String(b.scene || "a clean studio backdrop").slice(0, 900));
  try {
    const t = Date.now();
    const out = await generate(engine, prompt, [], aspect, "low");
    return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, engine: out.engine, model: out.model, ms: Date.now() - t });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e).slice(0, 240), engine }, { status: 502 });
  }
}
