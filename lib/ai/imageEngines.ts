// Server-only. The image engines behind one switch. Components never call these directly:
// they go through /api/generate.
//   gemini = Google Nano Banana (GEMINI_API_KEY with billing on)
//   openai = OpenAI GPT Image, the model behind ChatGPT's images (OPENAI_API_KEY)
//   cloudflare = FLUX.2 [klein] 4B on Cloudflare Workers AI (CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN).
//                Free daily allowance (10,000 neurons ≈ 60 images a day), then about $0.002 per image.
//                Apache 2.0 model, fine for commercial use. Takes up to 4 reference images under 512×512.
// Pick the default with IMAGE_ENGINE=cloudflare|gemini|openai; users can switch in the editor.
export type Engine = "gemini" | "openai" | "cloudflare";
export type Aspect = "1:1" | "4:5" | "9:16";
export type InImage = { mime: string; b64: string };
export type GenResult = { b64: string; mime: string; engine: Engine; model: string };

// Base addresses can be overridden for local testing only
const G_BASE = () => process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com";
const O_BASE = () => process.env.OPENAI_API_BASE || "https://api.openai.com";
const G_MODEL = () => process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3";
const G_SIZE = () => (/^(1K|2K|4K)$/.test(process.env.GEMINI_IMAGE_SIZE || "") ? process.env.GEMINI_IMAGE_SIZE! : "2K");
const O_MODEL = () => process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-sunburst";
const O_QUALITY = () => process.env.OPENAI_IMAGE_QUALITY || "medium"; // "high" costs about 4x more per image

// Server-side (paid) engines. A free Gemini key can't make images, so Nano Banana on your own key
// only appears once you turn it on with GEMINI_IMAGES=on (after enabling billing).
// The free test engines (Puter) run in the browser and are always offered by /api/engines.
export function engines(): Engine[] {
  const out: Engine[] = [];
  if (process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN) out.push("cloudflare");
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_IMAGES === "on") out.push("gemini");
  if (process.env.OPENAI_API_KEY) out.push("openai");
  return out;
}
export const FREE_ENGINES = ["puter-gemini", "puter-openai"] as const;
export function defaultEngine(): string {
  const list: string[] = [...engines(), ...FREE_ENGINES];
  const want = process.env.IMAGE_ENGINE || "";
  return list.includes(want) ? want : engines()[0] || "puter-gemini";
}
export const ENGINE_LABEL: Record<string, string> = {
  cloudflare: "FLUX klein · Cloudflare (about ₹0.17)",
  gemini: "Nano Banana · your Google key",
  openai: "GPT Image · your OpenAI key (about ₹4)",
  "puter-gemini": "Free test · Nano Banana (Puter)",
  "puter-openai": "Free test · GPT Image (Puter)",
};

// quality "low" is for empty backdrops (the real product is placed on top in the browser): about a quarter of the price
export async function generate(engine: Engine, prompt: string, images: InImage[], aspect: Aspect, quality?: "low"): Promise<GenResult> {
  if (engine === "cloudflare") return cloudflare(prompt, images, aspect);
  return engine === "openai" ? openai(prompt, images, aspect, quality) : gemini(prompt, images, aspect);
}

// ── Cloudflare Workers AI: FLUX.2 [klein] 4B (multipart form, even for text-only requests) ──
const CF_SIZES: Record<Aspect, [number, number]> = { "1:1": [1024, 1024], "4:5": [1024, 1280], "9:16": [864, 1536] };
async function cloudflare(prompt: string, images: InImage[], aspect: Aspect): Promise<GenResult> {
  const acc = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!acc || !tok) throw new Error("CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN are not set.");
  const model = process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-2-klein-4b";
  const [w, h] = CF_SIZES[aspect];
  const f = new FormData();
  f.set("prompt", prompt.slice(0, 2000)); f.set("width", String(w)); f.set("height", String(h));
  // Reference images must be under 512×512: the editor shrinks them before sending
  images.slice(0, 4).forEach((im, i) => f.append(`input_image_${i}`, new Blob([Buffer.from(im.b64, "base64")], { type: im.mime }), `ref${i}.${im.mime.split("/")[1] || "jpg"}`));
  const r = await fetch(`${process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com"}/client/v4/accounts/${acc}/ai/run/${model}`, { method: "POST", headers: { Authorization: "Bearer " + tok }, body: f });
  const j = await r.json().catch(() => null) as { result?: { image?: string }; image?: string; errors?: { code?: number; message?: string }[] } | null;
  const b64 = j?.result?.image || j?.image;
  if (!r.ok || !b64) {
    const e = j?.errors?.[0];
    if (e && (e.code === 4006 || /neurons|allocation|quota/i.test(e.message || ""))) throw new Error("Today's free Cloudflare images are used up. They reset at midnight UTC (5:30 am India), or add Workers Paid for about ₹0.15 an image.");
    throw new Error((e?.message || "Cloudflare didn't return an image.").slice(0, 200));
  }
  const mime = b64.startsWith("iVBOR") ? "image/png" : b64.startsWith("UklGR") ? "image/webp" : "image/jpeg";
  return { b64, mime, engine: "cloudflare", model };
}

// ── Google: Interactions API (current), with the older generateContent as a fallback ──
async function gemini(prompt: string, images: InImage[], aspect: Aspect): Promise<GenResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  const model = G_MODEL();
  const r = await fetch(`${G_BASE()}/v1beta/interactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key, "Api-Revision": "2026-05-20" },
    body: JSON.stringify({
      model,
      input: [{ type: "text", text: prompt }, ...images.map((i) => ({ type: "image", mime_type: i.mime, data: i.b64 }))],
      response_format: { type: "image", mime_type: "image/jpeg", aspect_ratio: aspect, image_size: G_SIZE() },
    }),
  });
  let j: unknown = await r.json().catch(() => null);
  let img = findImage(j);
  if (!r.ok || !img) {
    // Fallback: classic generateContent shape
    const r2 = await fetch(`${G_BASE()}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }, ...images.map((i) => ({ inline_data: { mime_type: i.mime, data: i.b64 } }))] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: aspect, imageSize: G_SIZE() } },
      }),
    });
    const j2 = await r2.json().catch(() => null);
    img = findImage(j2);
    if (!img) throw new Error(errText(j) || errText(j2) || "Google didn't return an image.");
    j = j2;
  }
  return { ...img, engine: "gemini", model };
}

// ── OpenAI: Images API. Edits when we have reference images, generations when we don't ──
const O_SIZES: Record<Aspect, { custom: string; std: string }> = {
  "1:1": { custom: "1024x1024", std: "1024x1024" },
  "4:5": { custom: "1088x1360", std: "1024x1536" },
  "9:16": { custom: "1008x1792", std: "1024x1536" },
};
async function openai(prompt: string, images: InImage[], aspect: Aspect, quality?: "low"): Promise<GenResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set.");
  const model = O_MODEL();
  // Custom sizes work on the newer Sunburst/Flare models; others get the standard portrait size
  // (the page crops to the exact ratio; the prompt keeps text inside the safe area).
  const size = /sunburst|flare/i.test(model) ? O_SIZES[aspect].custom : O_SIZES[aspect].std;
  // The standard 2:3 canvas gets centre-cropped to the real ratio, so tell the model which edges will go
  if (size === "1024x1536" && aspect === "4:5") prompt += "\nCANVAS NOTE: this canvas is 2:3 but will be cropped to 4:5. Keep ALL text, the logo and the product inside the middle 83% of the height; the top and bottom 8.5% must be plain background only.";
  if (size === "1024x1536" && aspect === "9:16") prompt += "\nCANVAS NOTE: this canvas is 2:3 but will be cropped to 9:16. Keep ALL text, the logo and the product inside the middle 84% of the width; the left and right 8% must be plain background only.";
  let r: Response;
  if (images.length) {
    const f = new FormData();
    f.set("model", model); f.set("prompt", prompt); f.set("size", size); f.set("quality", quality || O_QUALITY());
    f.set("output_format", "jpeg"); f.set("n", "1");
    images.forEach((im, i) => f.append("image[]", new Blob([Buffer.from(im.b64, "base64")], { type: im.mime }), `ref${i}.${im.mime.split("/")[1] || "png"}`));
    r = await fetch(`${O_BASE()}/v1/images/edits`, { method: "POST", headers: { Authorization: "Bearer " + key }, body: f });
  } else {
    r = await fetch(`${O_BASE()}/v1/images/generations`, {
      method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt, size, quality: quality || O_QUALITY(), output_format: "jpeg", n: 1 }),
    });
  }
  const j = await r.json().catch(() => null) as { data?: { b64_json?: string }[] } | null;
  const b64 = j?.data?.[0]?.b64_json;
  if (!r.ok || !b64) throw new Error(errText(j) || "OpenAI didn't return an image.");
  return { b64, mime: "image/jpeg", engine: "openai", model };
}

// Find the first image anywhere in a response (Google's shapes vary by API version)
function findImage(x: unknown, depth = 0): { b64: string; mime: string } | null {
  if (!x || typeof x !== "object" || depth > 12) return null;
  const o = x as Record<string, unknown>;
  const inline = (o.inline_data || o.inlineData) as Record<string, unknown> | undefined;
  if (inline && typeof inline.data === "string") return { b64: inline.data, mime: String(inline.mime_type || inline.mimeType || "image/png") };
  if ((o.type === "image" || typeof o.mime_type === "string") && typeof o.data === "string" && o.data.length > 200) return { b64: o.data, mime: String(o.mime_type || o.mimeType || "image/jpeg") };
  for (const v of Object.values(o)) { const f = findImage(v, depth + 1); if (f) return f; }
  return null;
}
function errText(j: unknown): string {
  const e = j && typeof j === "object" ? (j as { error?: { message?: string } }).error : null;
  return e?.message ? String(e.message).slice(0, 200) : "";
}
