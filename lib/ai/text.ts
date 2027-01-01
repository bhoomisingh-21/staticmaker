// Server-only: optional Gemini text calls (tone of voice, ad copy).
// Works on a FREE Gemini key. If GEMINI_API_KEY isn't set, callers fall back to rule-based copy.
const MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-3.1-flash-lite";

import { openaiJson, openaiTextOn } from "@/lib/ai/openaiText";

// A free text/vision AI is available: OpenAI's free daily tokens (first) or Gemini's free key (second)
export const hasGemini = () => !!process.env.GEMINI_API_KEY || openaiTextOn();

// Models to try in order. A free key is often rate-limited on one model but not the next.
const MODELS = [...new Set([MODEL, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite", "gemini-2.5-flash"])];

// Throws an Error with a message a person can act on
// The free "brain": OpenAI's free daily tokens first (gpt-5.4-mini), then Gemini.
// geminiOnly: for jobs Gemini does better (finding exact text boxes on an image).
export async function geminiJsonStrict<T>(prompt: string, schema: object, temperature = 0.9, images: { mime: string; b64: string }[] = [], o: { geminiOnly?: boolean } = {}): Promise<T> {
  if (!o.geminiOnly && openaiTextOn()) { try { return await openaiJson<T>(prompt, schema, images); } catch { /* used up or busy: Gemini next */ } }
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("no-key");
  let last = "";
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await fetch(`${process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com"}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts: [...images.map((im) => ({ inline_data: { mime_type: im.mime, data: im.b64 } })), { text: prompt }] }], generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature } }),
      }).catch(() => null);
      if (!r) { last = "network"; break; }
      if (r.ok) {
        const j = await r.json().catch(() => null);
        try { return JSON.parse(j.candidates[0].content.parts[0].text) as T; } catch { last = "empty"; break; }
      }
      const body = await r.text().catch(() => "");
      if (r.status === 400 && /API key|API_KEY/i.test(body)) throw new Error("Your Gemini key isn't working. Make a new one at aistudio.google.com/apikey and put it in Vercel as GEMINI_API_KEY.");
      if (r.status === 401 || r.status === 403) throw new Error("Your Gemini key was refused. Make a new one at aistudio.google.com/apikey and put it in Vercel as GEMINI_API_KEY.");
      last = String(r.status);
      if (r.status === 404) break;                     // model not on this key: try the next one
      if (r.status === 429 || r.status >= 500) { await new Promise((res) => setTimeout(res, 700 * (attempt + 1))); continue; }
      break;
    }
  }
  throw new Error(last === "429" ? "The free AI limit is used up for the moment. Try again in a minute." : "The AI didn't answer. Try again in a moment.");
}

export async function geminiJson<T>(prompt: string, schema: object): Promise<T | null> {
  try { return await geminiJsonStrict<T>(prompt, schema); } catch { return null; }
}

// Same, with images (e.g. the product photo) so the model can describe the product as it really is
export async function geminiJsonParts<T>(parts: object[], schema: object): Promise<T | null> {
  if (openaiTextOn()) {
    const ps = parts as { text?: string; inline_data?: { mime_type: string; data: string } }[];
    const text = ps.map((p) => p.text || "").filter(Boolean).join("\n");
    const ims = ps.filter((p) => p.inline_data).map((p) => ({ mime: p.inline_data!.mime_type, b64: p.inline_data!.data }));
    try { return await openaiJson<T>(text, schema, ims); } catch { /* Gemini next */ }
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const r = await fetch(`${process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com"}/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature: 1 } }),
  });
  if (!r.ok) return null;
  const j = await r.json();
  try { return JSON.parse(j.candidates[0].content.parts[0].text) as T; } catch { return null; }
}

// ── Cloudflare Workers AI text (the same account as the free FLUX photos) ──
// Writes template words for the person's product. Uses CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN.
const CF_TEXT = process.env.CLOUDFLARE_TEXT_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
export const hasCloudflareText = () => !!(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
export const hasCopywriter = () => hasCloudflareText() || hasGemini() || !!process.env.GROQ_API_KEY?.trim();

// Gemini's schema uses "STRING"/"OBJECT"; JSON Schema wants lowercase
const lowSchema = (s: unknown): unknown => Array.isArray(s) ? s.map(lowSchema) : s && typeof s === "object"
  ? Object.fromEntries(Object.entries(s as Record<string, unknown>).map(([k, v]) => [k, k === "type" && typeof v === "string" ? v.toLowerCase() : lowSchema(v)]))
  : s;
const firstJson = (txt: string) => { const a = txt.indexOf("{"), b = txt.lastIndexOf("}"); return a >= 0 && b > a ? JSON.parse(txt.slice(a, b + 1)) : null; };

export async function cloudflareJsonStrict<T>(prompt: string, schema: object, temperature = 0.8, maxTokens = 1400): Promise<T> {
  const acc = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!acc || !tok) throw new Error("no-key");
  const url = `${process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com"}/client/v4/accounts/${acc}/ai/run/${CF_TEXT}`;
  const body = (json: boolean) => JSON.stringify({
    messages: [{ role: "system", content: "You are a sharp Indian D2C ad copywriter. Reply with one JSON object only, no other text." }, { role: "user", content: prompt }],
    max_tokens: maxTokens, temperature,
    ...(json ? { response_format: { type: "json_schema", json_schema: lowSchema(schema) } } : {}),
  });
  let last = "";
  for (const json of [true, false]) { // some models reject response_format: retry with plain text and read the JSON out of it
    const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: body(json) }).catch(() => null);
    if (!r) { last = "network"; continue; }
    if (r.status === 401 || r.status === 403) throw new Error("Cloudflare refused the key. Check CLOUDFLARE_API_TOKEN has Workers AI access.");
    if (!r.ok) { last = String(r.status); continue; }
    const j = await r.json().catch(() => null);
    const res = j?.result?.response;
    try { const out = typeof res === "string" ? firstJson(res) : res; if (out && typeof out === "object") return out as T; } catch { /* try again */ }
    last = "empty";
  }
  throw new Error(last === "429" ? "Too many ads at once. Try again in a minute." : "The copywriter didn't answer. Try again in a moment.");
}

// ── Groq text (its own free daily limit, the GROQ_API_KEY already set up): the same Llama 3.3 70B writes the words,
// so Cloudflare's free allowance is left for the FLUX photos. GROQ_TEXT_MODEL picks the model.
export const hasGroqText = () => !!process.env.GROQ_API_KEY?.trim();
export async function groqJsonStrict<T>(prompt: string, temperature = 0.8, maxTokens = 1400): Promise<T> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) throw new Error("no-key");
  const model = process.env.GROQ_TEXT_MODEL || "llama-3.3-70b-versatile";
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 40000);
  try {
    const r = await fetch((process.env.GROQ_API_BASE || "https://api.groq.com/openai/v1") + "/chat/completions", {
      method: "POST", signal: ctl.signal, headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature, max_completion_tokens: maxTokens, response_format: { type: "json_object" },
        messages: [{ role: "system", content: "You are a sharp Indian D2C ad copywriter. Reply with one JSON object only, no other text." }, { role: "user", content: prompt }] }),
    });
    if (!r.ok) throw new Error(r.status === 429 ? "busy" : "groq " + r.status);
    const j = await r.json();
    const out = firstJson(String(j?.choices?.[0]?.message?.content || ""));
    if (!out || typeof out !== "object") throw new Error("empty");
    return out as T;
  } finally { clearTimeout(tm); }
}

// Words: Groq first (free, its own limit), then Gemini, and Cloudflare only as the last resort, because Cloudflare's
// free daily allowance is what the FLUX photos run on
export async function copyJsonStrict<T>(prompt: string, schema: object, temperature = 0.8, maxTokens = 1400): Promise<T> {
  let err: Error | null = null;
  if (hasGroqText()) { try { return await groqJsonStrict<T>(prompt, temperature, maxTokens); } catch (e) { err = e as Error; } }
  if (process.env.GEMINI_API_KEY) { try { return await geminiJsonStrict<T>(prompt, schema, temperature); } catch (e) { err = e as Error; } }
  if (hasCloudflareText()) { try { return await cloudflareJsonStrict<T>(prompt, schema, temperature, maxTokens); } catch (e) { err = e as Error; } }
  if (hasGemini()) return geminiJsonStrict<T>(prompt, schema, temperature);
  throw err || new Error("no-key");
}
