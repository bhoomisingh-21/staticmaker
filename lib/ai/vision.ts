// Server-only: free "look at this picture and answer in JSON" calls. Gemini first (free key), then Cloudflare's
// vision model (free daily allowance). Never the paid OpenAI key.
import { geminiJsonStrict, hasGemini } from "@/lib/ai/text";

type Im = { mime: string; b64: string };

export async function cfVisionJson<T>(prompt: string, im: Im, maxTokens = 600): Promise<T | null> {
  const acc = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!acc || !tok) return null;
  const model = process.env.CLOUDFLARE_VISION_MODEL || "@cf/meta/llama-4-scout-17b-16e-instruct";
  const r = await fetch(`${process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com"}/client/v4/accounts/${acc}/ai/run/${model}`, {
    method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ max_tokens: maxTokens, temperature: 0.1, messages: [{ role: "user", content: [{ type: "text", text: prompt + "\nReply with the JSON only." }, { type: "image_url", image_url: { url: `data:${im.mime};base64,${im.b64}` } }] }] }),
  }).catch(() => null);
  const j = r ? await r.json().catch(() => null) : null;
  const res = j?.result?.response;
  if (res && typeof res === "object") return res as T;
  if (typeof res !== "string") return null;
  const a = res.indexOf("{"), b = res.lastIndexOf("}");
  try { return a >= 0 && b > a ? (JSON.parse(res.slice(a, b + 1)) as T) : null; } catch { return null; }
}

export async function visionJson<T>(prompt: string, schema: object, im: Im): Promise<T | null> {
  if (hasGemini()) { try { return await geminiJsonStrict<T>(prompt, schema, 0.2, [im]); } catch { /* try Cloudflare */ } }
  return cfVisionJson<T>(prompt, im).catch(() => null);
}
