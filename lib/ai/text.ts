// Server-only: optional Gemini text calls (tone of voice, ad copy).
// Works on a FREE Gemini key. If GEMINI_API_KEY isn't set, callers fall back to rule-based copy.
const MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-3.1-flash-lite";

export const hasGemini = () => !!process.env.GEMINI_API_KEY;

// Models to try in order. A free key is often rate-limited on one model but not the next.
const MODELS = [...new Set([MODEL, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite", "gemini-2.5-flash"])];

// Throws an Error with a message a person can act on
export async function geminiJsonStrict<T>(prompt: string, schema: object, temperature = 0.9, images: { mime: string; b64: string }[] = []): Promise<T> {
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
