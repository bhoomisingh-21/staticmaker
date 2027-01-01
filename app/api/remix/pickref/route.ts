// POST /api/remix/pickref → which of the product's photos to give FLUX, and where the product itself is in it.
// The page sends one contact sheet of up to 9 numbered photos; a free vision model (Groq, then Gemini) picks the
// photo that shows the product alone, whole and clear, and gives the box around the main product only, so a box,
// a free gift, a card or words next to it are cropped away before FLUX sees the photo.
import { NextResponse } from "next/server";
import { guard } from "@/lib/maker/serverInputs";
import { groqVisionJson, hasGroq, visionJson } from "@/lib/ai/vision";
import { hasGemini } from "@/lib/ai/text";

export const runtime = "nodejs";
export const maxDuration = 60;

const prompt = (product: string, n: number) => `This contact sheet shows ${n} numbered photos (1 to ${n}) of one product: "${product}".
1) Pick the ONE photo that is best to copy the product from exactly: the product alone (a packshot), whole, sharp, large and seen clearly from the front. Avoid photos where it is worn by a person, used in a scene, tiny, cut off, mostly packaging, boxes or text, or a designed listing graphic with big headlines, labels or spec callouts. When photos are equally good, pick the lowest number.
2) In that photo, give the box around the MAIN product only, as percentages of that photo's own width and height: x0, y0 (top left) and x1, y1 (bottom right). Leave out any box or packaging, free gift, card, tag, words or second item next to it. For jewellery include the chain if it is attached. If the product itself carries a picture or photo (a photo frame, a printed magnet or card, a phone case, a poster), the box is the WHOLE product, never just the picture on it.
Answer JSON only: {"best": number, "box": [x0, y0, x1, y1]}`;
const schema = { type: "OBJECT", properties: { best: { type: "NUMBER" }, box: { type: "ARRAY", items: { type: "NUMBER" } } }, required: ["best", "box"] };

export async function POST(req: Request) {
  const g = guard(req, 0); if (g) return NextResponse.json({ error: g }, { status: 429 });
  if (!hasGroq() && !hasGemini()) return NextResponse.json({ error: "no free vision model" }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(String(b.sheet || ""));
  if (!m || m[2].length > 2_500_000) return NextResponse.json({ error: "bad image" }, { status: 400 });
  const n = Math.max(1, Math.min(9, Number(b.n) || 1));
  const im = { mime: m[1], b64: m[2] }, p = prompt(String(b.product || "the product").slice(0, 120), n);
  type Out = { best?: number; box?: number[] };
  const ok = (o: Out | null) => !!o && typeof o.best === "number" && Array.isArray(o.box) && o.box.length === 4 && o.box.every((v) => typeof v === "number");
  let out: Out | null = hasGroq() ? await groqVisionJson<Out>(p, im, 400).catch(() => null) : null;
  if (!ok(out)) out = await visionJson<Out>(p, schema, im).catch(() => null);
  if (!ok(out)) return NextResponse.json({ error: "no answer" }, { status: 502 });
  const best = Math.max(1, Math.min(n, Math.round(out!.best!)));
  const c = (v: number) => Math.max(0, Math.min(100, v));
  let [x0, y0, x1, y1] = out!.box!.map(c);
  if (x1 < x0) [x0, x1] = [x1, x0]; if (y1 < y0) [y0, y1] = [y1, y0];
  if (x1 - x0 < 8 || y1 - y0 < 8) { x0 = 0; y0 = 0; x1 = 100; y1 = 100; } // a box that small is a misread: use the whole photo
  return NextResponse.json({ best: best - 1, box: [x0, y0, x1, y1] });
}
