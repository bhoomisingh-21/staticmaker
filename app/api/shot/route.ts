// POST /api/shot → product photos (listing images, studio shots, lifestyle…) from a short request.
//   step "plan":  a text model turns the short request into a full photographer's brief (free Gemini key)
//   step "image": ONE photo of the real product on a server engine (Nano Banana / GPT Image / FLUX klein)
// Without a server engine the browser does the image step through the free Puter engines instead.
import { NextResponse } from "next/server";
import { safeEngine } from "@/lib/ai/paidGuard";
import { engines, generate, type Aspect, type Engine } from "@/lib/ai/imageEngines";
import { geminiJsonStrict, hasGemini } from "@/lib/ai/text";
import { guard, resolveImage } from "@/lib/maker/serverInputs";
import { visionJson } from "@/lib/ai/vision";
import { cleanFacts, factsPrompt, factsSchema, type Facts } from "@/lib/photo/recipes";
import { cleanShotPlan, localShotPlan, shotImagePrompt, fluxShotPrompt, shotPlanPrompt, shotPlanSchema } from "@/lib/photo/shots";

export const runtime = "nodejs";
export const maxDuration = 180;
const str = (v: unknown, n: number) => String(v ?? "").slice(0, n);

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const step = b.step === "image" ? "image" : "plan";
  const no = guard(req, step === "image" ? 1 : 0); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const ask = str(b.ask, 800), prev = str(b.prev, 1200), color = str(b.brandColor, 9);

  if (step === "plan") {
    const look = await resolveImage(b.image); // a small copy, so the brief fits what the product really is
    // Free step 1: what the product is and how it looks its best (sent back so the next shots of it skip this)
    let facts: Facts | null = cleanFacts(b.facts);
    if (!facts && look) facts = cleanFacts(await visionJson<unknown>(factsPrompt, factsSchema, look).catch(() => null));
    // Free step 2: their short request → a full photographer's brief.
    // Always answers: the AI reading when the key works, the built-in rules when it doesn't
    if (hasGemini()) {
      try {
        const raw = await geminiJsonStrict<unknown>(shotPlanPrompt({ ask, product: str(b.product, 120) || "the product", brand: str(b.brand, 60), about: str(b.about, 300), hasPhoto: true, prev, brandColor: color, facts }) + (look ? "\nThe attached image is the product photo: work out what the product is and pick a setting, props and mood that suit it (and its cultural use), unless they said otherwise." : ""), shotPlanSchema, 0.6, look ? [look] : []);
        return NextResponse.json({ plan: cleanShotPlan(raw, ask, !!prev, color), by: "ai", facts });
      } catch { /* fall through to the rules */ }
    }
    return NextResponse.json({ plan: localShotPlan(ask, !!prev, color), by: "rules", facts });
  }

  const list = engines();
  if (!list.length) return NextResponse.json({ error: "No server image engine. Pick a Free engine, or add a key (see .env.example)." }, { status: 501 });
  const picked = await safeEngine(req, list.includes(b.engine) ? b.engine : list[0], list); // paid OpenAI only for the owner
  if (!picked) return NextResponse.json({ error: "GPT Image only works for the emails in OPENAI_ALLOWED_EMAILS (Vercel → Settings → Environment Variables, Production). Check your sign-in email is listed exactly, then redeploy. Or pick a Free test engine." }, { status: 403 });
  const engine: Engine = picked;
  const aspect: Aspect = ["1:1", "4:5", "9:16"].includes(b.aspect) ? b.aspect : "1:1";
  const refs = (await Promise.all([b.image, ...(Array.isArray(b.images) ? b.images.slice(0, 3) : [])].map((x) => resolveImage(x)))).filter((x): x is NonNullable<typeof x> => !!x).slice(0, 3);
  if (!refs.length) return NextResponse.json({ error: "Add a product photo first." }, { status: 400 });
  const prevImg = b.prevImage ? await resolveImage(b.prevImage) : null;
  const prompt = engine === "cloudflare" && !prevImg ? fluxShotPrompt({ ask, brief: str(b.brief, 1200), product: str(b.product, 120) || "the product", aspect, facts: cleanFacts(b.facts), about: str(b.about, 300), logoSpace: str(b.logoSpace, 20) }) : shotImagePrompt({ ask, brief: str(b.brief, 1200), product: str(b.product, 120) || "the product", brand: str(b.brand, 60), aspect, edit: !!prevImg, change: str(b.change, 200), refs: refs.length, facts: cleanFacts(b.facts), about: str(b.about, 300), logoSpace: str(b.logoSpace, 20) });
  try {
    const out = await generate(engine, prompt, [...(prevImg ? [prevImg] : []), ...refs], aspect);
    return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, engine: out.engine, model: out.model });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e).slice(0, 240), engine }, { status: 502 });
  }
}
