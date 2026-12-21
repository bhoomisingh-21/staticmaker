// Server-only. The two image engines behind one switch. Components never call these directly:
// they go through /api/generate.
//   gemini = Google Nano Banana (GEMINI_API_KEY with billing on)
//   openai = OpenAI GPT Image, the model behind ChatGPT's images (OPENAI_API_KEY)
// Pick the default with IMAGE_ENGINE=gemini|openai; users can switch in the /make header.
export type Engine = "gemini" | "openai";
export type Aspect = "1:1" | "4:5" | "9:16";
export type InImage = { mime: string; b64: string };
export type GenResult = { b64: string; mime: string; engine: Engine; model: string };

// Base addresses can be overridden for local testing only
const G_BASE = () => process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com";
const O_BASE = () => process.env.OPENAI_API_BASE || "https://api.openai.com";
const G_MODEL = () => process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-2.1";
const G_SIZE = () => (/^(1K|2K|4K)$/.test(process.env.GEMINI_IMAGE_SIZE || "") ? process.env.GEMINI_IMAGE_SIZE! : "2K");
const O_MODEL = () => process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";
const O_QUALITY = () => process.env.OPENAI_IMAGE_QUALITY || "high";

// Server-side (paid) engines. A free Gemini key can't make images, so Nano Banana on your own key
// only appears once you turn it on with GEMINI_IMAGES=on (after enabling billing).
// The free test engines (Puter) run in the browser and are always offered by /api/engines.
export function engines(): Engine[] {
  const out: Engine[] = [];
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

export async function generate(engine: Engine, prompt: string, images: InImage[], aspect: Aspect): Promise<GenResult> {
  return engine === "openai" ? openai(prompt, images, aspect) : gemini(prompt, images, aspect);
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
async function openai(prompt: string, images: InImage[], aspect: Aspect): Promise<GenResult> {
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
    f.set("model", model); f.set("prompt", prompt); f.set("size", size); f.set("quality", O_QUALITY());
    f.set("output_format", "jpeg"); f.set("n", "1");
    images.forEach((im, i) => f.append("image[]", new Blob([Buffer.from(im.b64, "base64")], { type: im.mime }), `ref${i}.${im.mime.split("/")[1] || "png"}`));
    r = await fetch(`${O_BASE()}/v1/images/edits`, { method: "POST", headers: { Authorization: "Bearer " + key }, body: f });
  } else {
    r = await fetch(`${O_BASE()}/v1/images/generations`, {
      method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt, size, quality: O_QUALITY(), output_format: "jpeg", n: 1 }),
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
