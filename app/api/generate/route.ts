// POST /api/generate → one finished static ad image from the chosen engine.
// Sends: the current ad (edits), the real product photo, the logo, and the reference ad, in that order.
import { NextResponse } from "next/server";
import { safeEngine } from "@/lib/ai/paidGuard";
import { engines, generate, type Aspect, type Engine } from "@/lib/ai/imageEngines";
import { imagePrompt, type Concept } from "@/lib/maker/artDirector";
import { ideaById, type Idea } from "@/lib/maker/templates";
import { guard, resolveImage } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  const no = guard(req, 1); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const list = engines();
  if (!list.length) return NextResponse.json({ error: "No paid image engine is set up. Use a Free test engine, or add OPENAI_API_KEY / GEMINI_IMAGES=on in Vercel." }, { status: 501 });
  const picked = await safeEngine(req, list.includes(b.engine) ? b.engine : list[0], list); // paid OpenAI only for the owner
  if (!picked) return NextResponse.json({ error: "GPT Image only works for the emails in OPENAI_ALLOWED_EMAILS (Vercel → Settings → Environment Variables, Production). Check your sign-in email is listed exactly, then redeploy. Or pick a Free test engine." }, { status: 403 });
  const engine: Engine = picked;
  const aspect: Aspect = ["1:1", "4:5", "9:16"].includes(b.aspect) ? b.aspect : "4:5";
  const mode = ["new", "edit", "resize", "variation"].includes(b.mode) ? b.mode : "new";
  const c = b.concept as Concept;
  if (!c || !c.copy) return NextResponse.json({ error: "Missing concept." }, { status: 400 });
  const instruction = String(b.instruction || "").slice(0, 500);
  if (mode === "edit" && !instruction) return NextResponse.json({ error: "Say what to change." }, { status: 400 });

  const [current, product, logo, ref] = await Promise.all([
    mode === "new" ? null : resolveImage(b.current),
    resolveImage(b.product?.image),
    resolveImage(b.brand?.logo),
    mode === "new" ? resolveImage(b.ref?.image) : null,
  ]);
  if (mode !== "new" && !current) return NextResponse.json({ error: "Couldn't read the current ad." }, { status: 400 });
  const ideas = (Array.isArray(b.ideas) ? b.ideas : []).map((id: string) => ideaById(id)).filter(Boolean) as Idea[];
  const prompt = imagePrompt({
    mode, aspect, concept: c, instruction, lang: ["en", "hl", "hi"].includes(b.lang) ? b.lang : "en", ideas,
    brand: { name: String(b.brand?.name || "").slice(0, 60), colors: (b.brand?.colors || []).slice(0, 6), fonts: (b.brand?.fonts || []).slice(0, 3), tone: (b.brand?.tone || []).slice(0, 5) },
    product: { name: String(b.product?.name || "").slice(0, 120), price: Number(b.product?.price) || null, was: Number(b.product?.was) || null, about: String(b.product?.about || "").slice(0, 300) },
    inputs: { current: !!current, product: !!product, logo: !!logo, ref: !!ref },
  });
  const images = [current, product, logo, ref].filter(Boolean) as { mime: string; b64: string }[];
  try {
    const t = Date.now();
    const out = await generate(engine, prompt, images, aspect);
    return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, engine: out.engine, model: out.model, ms: Date.now() - t });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e).slice(0, 220), engine }, { status: 502 });
  }
}
