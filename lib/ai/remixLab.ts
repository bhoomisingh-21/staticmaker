// Server-only. One remix picture on a chosen model and quality, with what it really cost (from the usage the
// model reports). Used only by /api/lab/remix to compare models before "Remix this template" goes live.
import type { Aspect, InImage } from "./imageEngines";
import { PRICE } from "@/lib/statics/remix";

export type LabEngine = "gpt-low" | "gpt-medium" | "gemini" | "flux";
export type LabResult = { b64: string; mime: string; model: string; usd: number; how: string };

const O_BASE = () => process.env.OPENAI_API_BASE || "https://api.openai.com";
const G_BASE = () => process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com";
const O_SIZES: Record<Aspect, string> = { "1:1": "1024x1024", "4:5": "1088x1360", "9:16": "1008x1792" };

export function labEngines(): LabEngine[] {
  const out: LabEngine[] = [];
  if (process.env.OPENAI_API_KEY) out.push("gpt-low", "gpt-medium");
  if (process.env.GEMINI_API_KEY) out.push("gemini");
  if (process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN) out.push("flux");
  return out;
}

export async function labRemix(engine: LabEngine, prompt: string, images: InImage[], aspect: Aspect): Promise<LabResult> {
  if (engine === "gemini") return gemini(prompt, images, aspect);
  if (engine === "flux") return flux(prompt, images, aspect);
  return openai(prompt, images, aspect, engine === "gpt-low" ? "low" : "medium");
}

async function openai(prompt: string, images: InImage[], aspect: Aspect, quality: "low" | "medium"): Promise<LabResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set.");
  const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-sunburst";
  const custom = /sunburst|flare/i.test(model);
  const f = new FormData();
  f.set("model", model); f.set("prompt", prompt); f.set("size", custom ? O_SIZES[aspect] : aspect === "1:1" ? "1024x1024" : "1024x1536");
  f.set("quality", quality); f.set("output_format", "jpeg"); f.set("n", "1");
  images.forEach((im, i) => f.append("image[]", new Blob([Buffer.from(im.b64, "base64")], { type: im.mime }), `ref${i}.${im.mime.split("/")[1] || "png"}`));
  const r = await fetch(`${O_BASE()}/v1/images/edits`, { method: "POST", headers: { Authorization: "Bearer " + key }, body: f });
  type U = { input_tokens?: number; output_tokens?: number; input_tokens_details?: { text_tokens?: number; image_tokens?: number } };
  const j = await r.json().catch(() => null) as { data?: { b64_json?: string }[]; usage?: U; error?: { message?: string } } | null;
  const b64 = j?.data?.[0]?.b64_json;
  if (!r.ok || !b64) throw new Error((j?.error?.message || "OpenAI didn't return an image.").slice(0, 240));
  const u = j?.usage || {};
  const ti = u.input_tokens_details?.text_tokens ?? 0, ii = u.input_tokens_details?.image_tokens ?? Math.max(0, (u.input_tokens || 0) - ti), out = u.output_tokens || 0;
  const usd = (ti * PRICE.openai.text + ii * PRICE.openai.imageIn + out * PRICE.openai.out) / 1e6;
  return { b64, mime: "image/jpeg", model: `${model} · ${quality}`, usd, how: `${ti} text + ${ii} image tokens in, ${out} out` };
}

async function gemini(prompt: string, images: InImage[], aspect: Aspect): Promise<LabResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3";
  const size = "1K";
  const r = await fetch(`${G_BASE()}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }, ...images.map((i) => ({ inline_data: { mime_type: i.mime, data: i.b64 } }))] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: aspect, imageSize: size } },
    }),
  });
  const j = await r.json().catch(() => null) as Record<string, unknown> | null;
  const img = findImage(j);
  if (!img) {
    const msg = (j?.error as { message?: string } | undefined)?.message || "Google didn't return an image.";
    throw new Error((/billing|free tier|quota|limit: 0/i.test(msg) ? "Your Google key can't make images yet: turn on billing for it in Google AI Studio. " : "") + msg.slice(0, 200));
  }
  const um = (j?.usageMetadata || {}) as { promptTokenCount?: number };
  const inTok = um.promptTokenCount || 0;
  const usd = PRICE.gemini[size] + (inTok * PRICE.gemini.input) / 1e6;
  return { ...img, model: `${model} · ${size}`, usd, how: `${inTok} tokens in, one ${size} image out` };
}

async function flux(prompt: string, images: InImage[], aspect: Aspect): Promise<LabResult> {
  const acc = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!acc || !tok) throw new Error("Cloudflare isn't set up.");
  const model = process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-2-klein-4b";
  const S: Record<Aspect, [number, number]> = { "1:1": [1024, 1024], "4:5": [1024, 1280], "9:16": [864, 1536] };
  const f = new FormData();
  f.set("prompt", prompt.slice(0, 2000)); f.set("width", String(S[aspect][0])); f.set("height", String(S[aspect][1]));
  images.slice(0, 4).forEach((im, i) => f.append(`input_image_${i}`, new Blob([Buffer.from(im.b64, "base64")], { type: im.mime }), `ref${i}.jpg`));
  const r = await fetch(`${process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com"}/client/v4/accounts/${acc}/ai/run/${model}`, { method: "POST", headers: { Authorization: "Bearer " + tok }, body: f });
  const j = await r.json().catch(() => null) as { result?: { image?: string }; errors?: { message?: string }[] } | null;
  const b64 = j?.result?.image;
  if (!r.ok || !b64) throw new Error((j?.errors?.[0]?.message || "Cloudflare didn't return an image.").slice(0, 200));
  return { b64, mime: b64.startsWith("iVBOR") ? "image/png" : "image/jpeg", model, usd: PRICE.cloudflare, how: "free daily allowance, then about this much" };
}

function findImage(x: unknown, depth = 0): { b64: string; mime: string } | null {
  if (!x || typeof x !== "object" || depth > 12) return null;
  const o = x as Record<string, unknown>;
  const inline = (o.inline_data || o.inlineData) as Record<string, unknown> | undefined;
  if (inline && typeof inline.data === "string") return { b64: inline.data, mime: String(inline.mime_type || inline.mimeType || "image/png") };
  for (const v of Object.values(o)) { const f = findImage(v, depth + 1); if (f) return f; }
  return null;
}
