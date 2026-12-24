// Server-only: optional Gemini text calls (tone of voice, ad copy).
// Works on a FREE Gemini key. If GEMINI_API_KEY isn't set, callers fall back to rule-based copy.
const MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-3.1-flash-lite";

export const hasGemini = () => !!process.env.GEMINI_API_KEY;

export async function geminiJson<T>(prompt: string, schema: object): Promise<T | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const r = await fetch(`${process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com"}/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", responseSchema: schema } }),
  });
  if (!r.ok) return null;
  const j = await r.json();
  try { return JSON.parse(j.candidates[0].content.parts[0].text) as T; } catch { return null; }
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
