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
  if (hasGroq()) { const g = await groqVisionJson<T>(prompt, im).catch(() => null); if (g) return g; } // free, its own limit: Cloudflare is kept for FLUX
  if (hasGemini()) { try { return await geminiJsonStrict<T>(prompt, schema, 0.2, [im]); } catch { /* try Cloudflare */ } }
  return cfVisionJson<T>(prompt, im).catch(() => null);
}

// Grok (xAI) on their own key: looks at the picture and answers in JSON. Set XAI_API_KEY (or GROK_API_KEY) in Vercel;
// XAI_VISION_MODEL picks the model (a Grok model that reads images), XAI_API_BASE the address.
export const hasGrok = () => !!(process.env.XAI_API_KEY || process.env.GROK_API_KEY);
export async function grokVisionJson<T>(prompt: string, im: Im, maxTokens = 900): Promise<T | null> {
  const key = process.env.XAI_API_KEY || process.env.GROK_API_KEY;
  if (!key) return null;
  const base = (process.env.XAI_API_BASE || "https://api.x.ai/v1").replace(/\/$/, "");
  const model = process.env.XAI_VISION_MODEL || "grok-4.7";
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 45000);
  try {
    const r = await fetch(base + "/chat/completions", {
      method: "POST", signal: ctl.signal, headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0.2, max_tokens: maxTokens, response_format: { type: "json_object" },
        messages: [{ role: "user", content: [{ type: "image_url", image_url: { url: `data:${im.mime};base64,${im.b64}`, detail: "high" } }, { type: "text", text: prompt + "\nReply with one JSON object only." }] }] }),
    });
    const j = await r.json().catch(() => null);
    const res = j?.choices?.[0]?.message?.content;
    if (typeof res !== "string") return null;
    const a = res.indexOf("{"), b = res.lastIndexOf("}");
    return a >= 0 && b > a ? (JSON.parse(res.slice(a, b + 1)) as T) : null;
  } catch { return null; } finally { clearTimeout(tm); }
}

// Groq on its own key (the same GROQ_API_KEY a Groq account already has; Groq's free plan covers it within its rate
// limits). Its vision model reads the picture and answers in JSON. GROQ_VISION_MODEL picks the model.
export const hasGroq = () => !!process.env.GROQ_API_KEY?.trim();
export async function groqVisionJson<T>(prompt: string, im: Im, maxTokens = 1200): Promise<T | null> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return null;
  const model = process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";
  const body = (extra: object) => JSON.stringify({ model, temperature: 0.2, max_completion_tokens: maxTokens, response_format: { type: "json_object" }, ...extra,
    messages: [{ role: "user", content: [{ type: "text", text: prompt + "\nReply with one JSON object only." }, { type: "image_url", image_url: { url: `data:${im.mime};base64,${im.b64}` } }] }] });
  const call = async (extra: object) => {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 45000);
    try { return await fetch((process.env.GROQ_API_BASE || "https://api.groq.com/openai/v1") + "/chat/completions", { method: "POST", signal: ctl.signal, headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: body(extra) }); }
    finally { clearTimeout(tm); }
  };
  try {
    let r = await call({ reasoning_format: "hidden" }); // a thinking model: only the answer, not its working
    if (r.status === 400) r = await call({});
    const j = await r.json().catch(() => null);
    const res = String(j?.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "");
    const a = res.indexOf("{"), b = res.lastIndexOf("}");
    return a >= 0 && b > a ? (JSON.parse(res.slice(a, b + 1)) as T) : null;
  } catch { return null; }
}
