// POST /api/design → the whole ad drawn by an image model, words included (like ChatGPT images).
//   step "copy":  the words + scene, written by Gemini text (works on a free key)
//   step "image": ONE finished ad image on a server engine (Nano Banana or GPT Image on your key)
// Free Puter engines run the image step in the browser with the same prompt instead.
import { NextResponse } from "next/server";
import { safeEngine } from "@/lib/ai/paidGuard";
import { engines, generate, type Aspect, type Engine } from "@/lib/ai/imageEngines";
import { copyJsonStrict, geminiJsonStrict, hasCopywriter, hasGemini } from "@/lib/ai/text";
import { designCopyPrompt, designPrompt, type DesignIn } from "@/lib/templates/prompts";
import { cleanLayout, cleanPlan, directorPrompt, directorSchema, type DesignCopy } from "@/lib/templates/director";
import { guard, resolveImage } from "@/lib/maker/serverInputs";
import { relayoutPrompt } from "@/lib/templates/relayout";

export const runtime = "nodejs";
export const maxDuration = 180;

const S = { type: "STRING" };
const N = { type: "NUMBER" };
const schema = { type: "OBJECT", properties: { headline: S, sub: S, cta: S, badge: S, scene: S, style: S,
  layout: { type: "OBJECT", properties: { align: S, cta: S, price: S, badge: S, zoom: N, shade: S, size: S }, required: ["align", "cta", "price", "badge", "zoom", "shade", "size"] } },
  required: ["headline", "sub", "cta", "badge", "scene", "style", "layout"] };
const str = (v: unknown, n: number) => String(v ?? "").slice(0, n);

function input(b: Record<string, any>): DesignIn { // eslint-disable-line @typescript-eslint/no-explicit-any
  return {
    ask: str(b.ask, 800), lang: ["en", "hl", "hi"].includes(b.lang) ? b.lang : "en",
    product: { name: str(b.product?.name || "the product", 120), price: Number(b.product?.price) || null, was: Number(b.product?.was) || null, about: str(b.product?.about, 400) },
    brand: { name: str(b.brand?.name, 60), primary: str(b.brand?.primary, 9), second: str(b.brand?.second, 9), ink: str(b.brand?.ink, 9), paper: str(b.brand?.paper, 9) },
    prev: b.prev ? cleanCopy(b.prev) : null,
  };
}
function cleanCopy(c: Record<string, unknown>): DesignCopy {
  return { headline: str(c.headline, 120), sub: str(c.sub, 160), cta: str(c.cta, 40), badge: str(c.badge, 30), scene: str(c.scene, 500), style: str(c.style, 200), layout: cleanLayout(c.layout) };
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const step = b.step === "image" || b.step === "relayout" ? "image" : b.step === "plan" ? "plan" : "copy";
  const no = guard(req, step === "image" ? 1 : 0); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const i = input(b);

  // The director: reads any message (plus an optional reference ad image) and returns the whole plan
  if (step === "plan") {
    if (!hasCopywriter()) return NextResponse.json({ error: "no-key" }, { status: 501 });
    const prev = b.prev ? cleanCopy(b.prev) : null;
    const ref = b.refImage ? await resolveImage(b.refImage) : null;
    const prompt = directorPrompt({ ...i, engine: b.engine === "paid" ? "paid" : "free", prev, versions: Number(b.versions) || 0, size: ["1:1", "4:5", "9:16"].includes(b.size) ? b.size : "4:5", hasRef: !!ref, brand: { ...i.brand, site: str(b.brand?.site, 60) } });
    try {
      // Cloudflare text first (free); a reference picture needs Gemini, which can see images
      const raw = ref && hasGemini()
        ? await geminiJsonStrict<unknown>(prompt, directorSchema, 0.7, [{ mime: ref.mime, b64: ref.b64 }])
        : await copyJsonStrict<unknown>(prompt, directorSchema, 0.7);
      return NextResponse.json({ plan: cleanPlan(raw, prev) });
    } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 502 }); }
  }
  if (step === "copy") {
    if (!hasCopywriter()) return NextResponse.json({ error: "no-key" }, { status: 501 });
    try { return NextResponse.json({ copy: cleanCopy(await copyJsonStrict<Record<string, unknown>>(designCopyPrompt(i), schema, 0.9)) }); }
    catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 502 }); }
  }

  const list = engines().filter((e) => e !== "cloudflare"); // FLUX klein can't spell words reliably
  if (!list.length) return NextResponse.json({ error: "No server engine for full AI ads. Add OPENAI_API_KEY, or turn on GEMINI_IMAGES (see .env.example), or pick a Free Puter engine." }, { status: 501 });
  const picked = await safeEngine(req, list.includes(b.engine) ? b.engine : list[0], list); // paid OpenAI only for the owner
  if (!picked) return NextResponse.json({ error: "GPT Image only works for the emails in OPENAI_ALLOWED_EMAILS (Vercel → Settings → Environment Variables, Production). Check your sign-in email is listed exactly, then redeploy. Or pick a Free test engine." }, { status: 403 });
  const engine: Engine = picked;
  const aspect: Aspect = ["1:1", "4:5", "9:16"].includes(b.aspect) ? b.aspect : "1:1";
  if (b.step === "relayout") { // the same ad, re-arranged for a new size (every word and the product kept)
    const ad = await resolveImage(b.adImage);
    if (!ad) return NextResponse.json({ error: "No ad to resize." }, { status: 400 });
    try {
      const out = await generate(engine, relayoutPrompt(aspect), [ad], aspect);
      return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, engine: out.engine, model: out.model });
    } catch (e) { return NextResponse.json({ error: String((e as Error).message || e).slice(0, 240), engine }, { status: 502 }); }
  }
  const product = await resolveImage(b.image);
  if (!product) return NextResponse.json({ error: "Add a product photo first." }, { status: 400 });
  const prevImg = b.edit ? await resolveImage(b.prevImage) : null;
  const copy = cleanCopy(b.copy || {});
  const refAd = b.refImage ? await resolveImage(b.refImage) : null;
  const keep = Array.isArray(b.keep) ? b.keep.map((x: unknown) => str(x, 60)).slice(0, 6) : [];
  const prompt = designPrompt({ copy, product: i.product, brand: i.brand, aspect, edit: !!prevImg, ask: i.ask, keep, change: str(b.change, 200), hasRef: !!refAd, logo: !!b.logo, tplRef: !!b.tplRef && !!refAd, extra: str(b.extra, 160) });
  try {
    const refs = [...(prevImg ? [prevImg] : []), product, ...(refAd ? [refAd] : [])];
    const out = await generate(engine, prompt, refs, aspect);
    return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, engine: out.engine, model: out.model });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e).slice(0, 240), engine }, { status: 502 });
  }
}
