// POST /api/design/text { image } → every piece of text on an AI-drawn ad: what it says, where it is, its colour.
// Free: Gemini (good at finding boxes) first, Cloudflare's vision model if Gemini isn't set up. The picture itself is
// never redrawn: the browser swaps the letters on its own (components/make/TextFix.tsx). No OpenAI here.
import { NextResponse } from "next/server";
import { geminiJsonStrict, hasGemini } from "@/lib/ai/text";
import { guard, resolveImage } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 60;

export type TextBlock = { text: string; role: string; box: [number, number, number, number]; lines: number; color: string; align: "left" | "center" | "right"; weight: "black" | "bold" | "regular"; style: "sans" | "serif" | "script"; on: "button" | "plain" | "photo"; angle: number };

const S = { type: "STRING" }, I = { type: "INTEGER" };
const schema = { type: "OBJECT", properties: { blocks: { type: "ARRAY", items: { type: "OBJECT",
  properties: { text: S, role: S, box_2d: { type: "ARRAY", items: I }, lines: I, color: S, align: S, weight: S, style: S, on: S, angle: I },
  required: ["text", "role", "box_2d", "lines", "color", "align", "weight", "style", "on", "angle"] } } }, required: ["blocks"] };

const PROMPT = `This is a social media ad. List every separate piece of text that is part of the ad's design (headline, sub-headline, offer, price, badge or sticker, button / CTA, small print, website).
IGNORE: text printed on the product or its packaging, and the brand logo.
One entry per separate text block (a headline over 2 lines is ONE block with lines 2; a button is its own block).
For each:
- text: exactly as written, same capitals
- role: one of headline, sub, cta, badge, price, offer, small, other
- box_2d: [ymin, xmin, ymax, xmax] from 0 to 1000, TIGHT around the letters only (not the button or sticker shape behind them)
- lines: number of text lines in the block
- color: hex colour of the letters, like #FFFFFF
- align: left, center or right
- weight: black (very heavy), bold or regular
- style: sans, serif or script
- on: "button" if the letters sit on a button, pill, sticker or badge shape; "plain" if on a flat or gradient background; "photo" if over a photo
- angle: how much the text is tilted, in degrees (0 = level; negative = rising to the right, positive = falling to the right)
Return JSON {"blocks": [...]}.`;

function clean(raw: unknown): TextBlock[] {
  const list = ((raw as { blocks?: unknown[] })?.blocks || []) as Record<string, unknown>[];
  const out: TextBlock[] = [];
  for (const b of list) {
    const box = (Array.isArray(b.box_2d) ? b.box_2d : []).map(Number);
    if (box.length !== 4 || box.some((n) => !isFinite(n))) continue;
    const [y0, x0, y1, x1] = box.map((n) => Math.max(0, Math.min(1000, n)));
    const text = String(b.text || "").trim().slice(0, 200);
    if (!text || y1 - y0 < 5 || x1 - x0 < 5 || y1 - y0 > 700) continue;
    const pick = <T extends string>(v: unknown, ok: T[], d: T) => (ok.includes(String(v).toLowerCase() as T) ? (String(v).toLowerCase() as T) : d);
    out.push({
      text, role: pick(b.role, ["headline", "sub", "cta", "badge", "price", "offer", "small", "other"], "other"),
      box: [x0 / 1000, y0 / 1000, (x1 - x0) / 1000, (y1 - y0) / 1000], // x, y, w, h as 0..1
      lines: Math.max(1, Math.min(6, Math.round(Number(b.lines) || 1))),
      color: /^#[0-9a-f]{6}$/i.test(String(b.color)) ? String(b.color) : "",
      align: pick(b.align, ["left", "center", "right"], "center"),
      weight: pick(b.weight, ["black", "bold", "regular"], "bold"),
      style: pick(b.style, ["sans", "serif", "script"], "sans"),
      on: pick(b.on, ["button", "plain", "photo"], "plain"),
      angle: Math.max(-45, Math.min(45, Math.round(Number(b.angle) || 0))),
    });
  }
  return out.slice(0, 14);
}

async function cloudflareVision(im: { mime: string; b64: string }): Promise<unknown> {
  const acc = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!acc || !tok) throw new Error("no-key");
  const model = process.env.CLOUDFLARE_VISION_MODEL || "@cf/meta/llama-4-scout-17b-16e-instruct";
  const r = await fetch(`${process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com"}/client/v4/accounts/${acc}/ai/run/${model}`, {
    method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ max_tokens: 1800, temperature: 0.1, messages: [{ role: "user", content: [{ type: "text", text: PROMPT + "\nReply with the JSON only. Use the key box_2d." }, { type: "image_url", image_url: { url: `data:${im.mime};base64,${im.b64}` } }] }] }),
  });
  const j = await r.json().catch(() => null);
  const res = j?.result?.response;
  if (typeof res !== "string") return res;
  const a = res.indexOf("{"), b = res.lastIndexOf("}");
  return a >= 0 && b > a ? JSON.parse(res.slice(a, b + 1)) : null;
}

export async function POST(req: Request) {
  const no = guard(req, 0); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const im = await resolveImage(b.image);
  if (!im) return NextResponse.json({ error: "No image." }, { status: 400 });
  let blocks: TextBlock[] = [];
  if (hasGemini()) { try { blocks = clean(await geminiJsonStrict<unknown>(PROMPT, schema, 0.1, [im], { geminiOnly: !!process.env.GEMINI_API_KEY })); } catch { /* try the next */ } }
  if (!blocks.length) { try { blocks = clean(await cloudflareVision(im)); } catch { /* none */ } }
  if (!blocks.length) return NextResponse.json({ error: "Couldn't read the words on this ad. Drag a box over the words instead." }, { status: 502 });
  return NextResponse.json({ blocks });
}
