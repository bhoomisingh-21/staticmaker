// POST /api/photo → ONE AI product photo (the "AI photoshoot"), on the engine the user picked.
// The words are never painted by the model: the template draws them on top in code.
import { NextResponse } from "next/server";
import { safeEngine } from "@/lib/ai/paidGuard";
import { engines, generate, type Aspect, type Engine } from "@/lib/ai/imageEngines";
import { photoPrompt } from "@/lib/templates/prompts";
import { guard, resolveImage } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  const no = guard(req, 1); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const list = engines();
  if (!list.length) return NextResponse.json({ error: "No server image engine is set up. Add Cloudflare keys in Vercel (see .env.example), or use a Free test engine." }, { status: 501 });
  const picked = await safeEngine(req, list.includes(b.engine) ? b.engine : list[0], list); // paid OpenAI only for the owner
  if (!picked) return NextResponse.json({ error: "GPT Image only works for the emails in OPENAI_ALLOWED_EMAILS (Vercel → Settings → Environment Variables, Production). Check your sign-in email is listed exactly, then redeploy. Or pick a Free test engine." }, { status: 403 });
  const engine: Engine = picked;
  const aspect: Aspect = ["1:1", "4:5", "9:16"].includes(b.aspect) ? b.aspect : "4:5";
  const product = await resolveImage(b.image);
  if (!product) return NextResponse.json({ error: "Add a product photo first." }, { status: 400 });
  const prompt = photoPrompt({
    product: String(b.productName || "the product").slice(0, 120), brand: String(b.brandName || "").slice(0, 60),
    scene: String(b.scene || "a clean studio backdrop").slice(0, 400),
    space: ["top", "left", "right", "bottom", "none"].includes(b.space) ? b.space : "top",
    colors: Array.isArray(b.colors) ? b.colors.slice(0, 3).map(String) : [],
  });
  try {
    const t = Date.now();
    const out = await generate(engine, prompt, [product], aspect);
    return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, engine: out.engine, model: out.model, ms: Date.now() - t });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e).slice(0, 240), engine }, { status: 502 });
  }
}
