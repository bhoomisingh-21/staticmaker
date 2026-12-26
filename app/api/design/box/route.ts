// POST /api/design/box { image } → where the product is in a photo: { box: [x, y, w, h] } as 0-1 fractions.
// Free (Gemini first: it's the best at boxes; then OpenAI's free tokens; then Cloudflare's vision model).
// Used to crop a photo to a new size around the product, so the photo itself never has to be redrawn.
import { NextResponse } from "next/server";
import { geminiJsonStrict, hasGemini } from "@/lib/ai/text";
import { cfVisionJson } from "@/lib/ai/vision";
import { guard, resolveImage } from "@/lib/maker/serverInputs";

const PROMPT = `Find what must stay in the picture if it is cropped:
- box_2d: the product being sold (all of it: every bottle, piece or part; if it is worn by a person, the product itself plus the face if the face is visible)
- text_boxes: one box for EVERY logo, brand name, word, price or badge printed on the picture itself (not text printed on the product), even small or partly cut ones near the edges. Empty list if none.
All boxes are [ymin, xmin, ymax, xmax] on a 0-1000 scale, tight.`;
const BOX = { type: "ARRAY", items: { type: "INTEGER" } };
const schema = { type: "OBJECT", properties: { box_2d: BOX, text_boxes: { type: "ARRAY", items: BOX } }, required: ["box_2d", "text_boxes"] };

export async function POST(req: Request) {
  const no = guard(req, 0); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const im = await resolveImage(b.image);
  if (!im) return NextResponse.json({ error: "No image." }, { status: 400 });
  let raw: { box_2d?: number[]; text_boxes?: number[][] } | null = null;
  if (hasGemini()) { try { raw = await geminiJsonStrict(PROMPT, schema, 0.1, [im], { geminiOnly: !!process.env.GEMINI_API_KEY }); } catch { /* next */ } }
  if (!raw?.box_2d) raw = await cfVisionJson<{ box_2d?: number[]; text_boxes?: number[][] }>(PROMPT + "\nUse the keys box_2d and text_boxes.", im).catch(() => null);
  const ok = (v: unknown): v is number[] => Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === "number");
  if (!ok(raw?.box_2d)) return NextResponse.json({ box: null });
  // keep = the product AND every logo / word on the picture, so a crop never cuts the brand name
  const all = [raw!.box_2d, ...(Array.isArray(raw!.text_boxes) ? raw!.text_boxes.filter(ok) : [])];
  let y0 = 1, x0 = 1, y1 = 0, x1 = 0;
  for (const v of all) { const [a, b, c, d] = v.map((n) => Math.max(0, Math.min(1000, n)) / 1000); if (c - a < 0.005 || d - b < 0.005) continue; y0 = Math.min(y0, a); x0 = Math.min(x0, b); y1 = Math.max(y1, c); x1 = Math.max(x1, d); }
  if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return NextResponse.json({ box: null });
  return NextResponse.json({ box: [x0, y0, x1 - x0, y1 - y0], texts: all.length - 1 });
}
