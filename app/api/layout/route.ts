// POST /api/layout → the smart layout's changes for one ad: a free vision model looks at the ad as it is now.
import { NextResponse } from "next/server";
import { grokVisionJson, groqVisionJson, hasGrok, hasGroq, visionJson } from "@/lib/ai/vision";
import { hasGemini } from "@/lib/ai/text";
import { cleanLayout, layoutPrompt, layoutSchema, type LayoutLayer } from "@/lib/statics/smartLayout";
import { guard } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const no = guard(req, 1); if (no) return NextResponse.json({ error: no }, { status: 429 });
  if (!hasGroq() && !hasGrok() && !hasGemini() && !(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN)) return NextResponse.json({ error: "no free vision model" }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(String(b.image || ""));
  if (!m || m[2].length > 2_000_000) return NextResponse.json({ error: "bad image" }, { status: 400 });
  const layers: LayoutLayer[] = (Array.isArray(b.layers) ? b.layers : []).slice(0, 40).map((l: LayoutLayer) => ({ i: Number(l.i), kind: String(l.kind || "").slice(0, 12), box: (Array.isArray(l.box) ? l.box : []).slice(0, 4).map(Number), text: l.text ? String(l.text).slice(0, 80) : undefined, color: l.color ? String(l.color).slice(0, 20) : undefined }));
  const prompt = layoutPrompt(String(b.name || "this product").slice(0, 120), layers), im = { mime: m[1], b64: m[2] };
  // Groq first (their free Groq key), then Grok (an xAI key), then free Gemini, then Cloudflare's free vision
  const shaped = prompt + `\nJSON shape: {"product":{"scale":1,"dx":0,"dy":0},"layers":[{"i":0,"dx":0,"dy":0,"scale":1,"color":"#000000","hide":false}],"notes":["..."]}`;
  let clean = hasGroq() ? cleanLayout(await groqVisionJson<unknown>(shaped, im), layers) : null;
  if (!clean && hasGrok()) clean = cleanLayout(await grokVisionJson<unknown>(shaped, im), layers);
  if (!clean) clean = cleanLayout(await visionJson<unknown>(prompt, layoutSchema, im).catch(() => null), layers);
  if (!clean) return NextResponse.json({ error: "no layout came back" }, { status: 502 });
  return NextResponse.json(clean);
}
