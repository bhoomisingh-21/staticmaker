// POST /api/design/box { image } → where the product is in a photo: { box: [x, y, w, h] } as 0-1 fractions.
// Free (Gemini first: it's the best at boxes; then OpenAI's free tokens; then Cloudflare's vision model).
// Used to crop a photo to a new size around the product, so the photo itself never has to be redrawn.
import { NextResponse } from "next/server";
import { geminiJsonStrict, hasGemini } from "@/lib/ai/text";
import { cfVisionJson } from "@/lib/ai/vision";
import { guard, resolveImage } from "@/lib/maker/serverInputs";

const PROMPT = `Find the product being sold in this photo (all of it: every bottle, piece or part; if it is worn by a person, the product itself plus the face if the face is visible).
Return box_2d = [ymin, xmin, ymax, xmax] on a 0-1000 scale, tight around it.`;
const schema = { type: "OBJECT", properties: { box_2d: { type: "ARRAY", items: { type: "INTEGER" } } }, required: ["box_2d"] };

export async function POST(req: Request) {
  const no = guard(req, 0); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const im = await resolveImage(b.image);
  if (!im) return NextResponse.json({ error: "No image." }, { status: 400 });
  let raw: { box_2d?: number[] } | null = null;
  if (hasGemini()) { try { raw = await geminiJsonStrict(PROMPT, schema, 0.1, [im], { geminiOnly: !!process.env.GEMINI_API_KEY }); } catch { /* next */ } }
  if (!raw?.box_2d) raw = await cfVisionJson<{ box_2d?: number[] }>(PROMPT + "\nUse the key box_2d.", im).catch(() => null);
  const v = raw?.box_2d;
  if (!Array.isArray(v) || v.length !== 4 || v.some((n) => typeof n !== "number")) return NextResponse.json({ box: null });
  const [y0, x0, y1, x1] = v.map((n) => Math.max(0, Math.min(1000, n)) / 1000);
  if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return NextResponse.json({ box: null });
  return NextResponse.json({ box: [x0, y0, x1 - x0, y1 - y0] });
}
