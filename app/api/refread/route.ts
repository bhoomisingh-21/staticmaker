// POST /api/refread { ref, product, about, brand, price, was } → how a reference ad is built, read by a free vision
// model (Groq first, Gemini or Cloudflare as backups), so Make can copy it in code: its size, whether the picture is a
// photo (and what the scene is), where the product stands, and every line of words with its place, font style,
// weight, colour and the word set apart in another style. Each line also comes back rewritten for THEIR product,
// the same length and tone. Free: no image model is used here.
import { NextResponse } from "next/server";
import { visionJson } from "@/lib/ai/vision";
import { guard } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 60;

export type RefLine = { text: string; mine: string; box: number[]; font: string; weight: number; color: string; align: string; size: number; upper?: boolean; hl?: string; hlColor?: string; hlFont?: string; bg?: string };
export type RefSpec = { size: "1:1" | "4:5" | "9:16"; photo: boolean; scene: string; bg: string; product: number[]; lines: RefLine[]; mood: string };

const schema = { type: "OBJECT" };
const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const hex = (v: unknown, d: string) => (/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v) : d);
const FONTS = ["sans", "bold-sans", "condensed", "serif", "serif-italic", "script", "hand", "marker", "mono"];

export async function POST(req: Request) {
  const g = guard(req, 0); if (g) return NextResponse.json({ error: g }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(String(b.ref || ""));
  if (!m || m[2].length > 3_000_000) return NextResponse.json({ error: "bad image" }, { status: 400 });
  const product = String(b.product || "the product").slice(0, 120), about = String(b.about || "").slice(0, 400), brand = String(b.brand || "").slice(0, 60);
  const price = Number(b.price) || 0, was = Number(b.was) || 0;
  const prompt = `This is a static ad we want to copy EXACTLY in layout, fonts and feel, for a different product: "${product}"${brand ? ` by ${brand}` : ""}${price ? `, ₹${price}${was > price ? ` (MRP ₹${was})` : ""}` : ""}.${about ? ` About it: ${about}` : ""}
Read the ad and describe how it is built. All boxes are percentages of the ad's width and height: [x, y, w, h] from the top left.
- size: the ad's shape, "1:1", "4:5" or "9:16".
- photo: true if the background is a photograph, false if it is a flat colour or designed background.
- scene: if photo, describe a NEW photo in the same style, light, colours and mood, but made for "${product}" (who would use it, where, doing what). One sentence, no words or text in it. If not photo, "".
- bg: the main background colour as #hex.
- product: the box where the product or main subject stands.
- mood: 3-6 words for the feel (e.g. "warm, candid, soft evening light").
- lines: every line or block of words in the ad, top to bottom. For each:
  text: the words as written; mine: the same line rewritten for "${product}", same length, same tone and same trick (a pun stays a pun), never an invented claim or number, prices only as given above;
  box; font: one of ${FONTS.join(", ")}; weight: 300-900; color: #hex; align: left, center or right; size: the letter height as % of the ad's width;
  upper: true if written in capitals; bg: #hex if the words sit on a coloured band or pill, else "";
  hl: the word or words written in a DIFFERENT style inside the line (e.g. a yellow italic word), taken from "mine", else ""; hlColor: its #hex; hlFont: its font from the same list.
Reply JSON: {"size":"","photo":true,"scene":"","bg":"","product":[0,0,0,0],"mood":"","lines":[{"text":"","mine":"","box":[0,0,0,0],"font":"","weight":700,"color":"","align":"","size":0,"upper":false,"bg":"","hl":"","hlColor":"","hlFont":""}]}`;
  type Raw = { size?: string; photo?: boolean; scene?: string; bg?: string; product?: number[]; mood?: string; lines?: Partial<RefLine>[] };
  const out = await visionJson<Raw>(prompt, schema, { mime: m[1], b64: m[2] }).catch(() => null);
  if (!out || !Array.isArray(out.lines) || !out.lines.length) return NextResponse.json({ error: "couldn't read the layout" }, { status: 502 });
  const box = (v: unknown, d: number[]) => (Array.isArray(v) && v.length === 4 ? v.map((x, i) => num(x, 0, 100, d[i])) : d);
  const lines: RefLine[] = out.lines.slice(0, 8).map((l) => ({
    text: String(l.text || "").slice(0, 160), mine: String(l.mine || l.text || "").slice(0, 160), box: box(l.box, [8, 8, 84, 10]),
    font: FONTS.includes(String(l.font)) ? String(l.font) : "sans", weight: num(l.weight, 300, 900, 700), color: hex(l.color, "#111111"),
    align: ["left", "center", "right"].includes(String(l.align)) ? String(l.align) : "center", size: num(l.size, 2, 20, 6), upper: !!l.upper,
    bg: l.bg && /^#[0-9a-f]{6}$/i.test(String(l.bg)) ? String(l.bg) : "", hl: String(l.hl || "").slice(0, 60), hlColor: hex(l.hlColor, ""), hlFont: FONTS.includes(String(l.hlFont)) ? String(l.hlFont) : "",
  })).filter((l) => l.mine.trim());
  if (!lines.length) return NextResponse.json({ error: "no words found" }, { status: 502 });
  const spec: RefSpec = {
    size: (["1:1", "4:5", "9:16"].includes(String(out.size)) ? out.size : "4:5") as RefSpec["size"], photo: out.photo !== false, scene: String(out.scene || "").slice(0, 400),
    bg: hex(out.bg, "#F4EFE8"), product: box(out.product, [20, 30, 60, 55]), mood: String(out.mood || "").slice(0, 80), lines,
  };
  return NextResponse.json({ spec });
}
