// Server-only: OpenAI's small text model (default gpt-5.4-mini) as the FIRST free brain, Gemini second.
// Free only because the OpenAI org shares its traffic with OpenAI ("complimentary daily tokens": up to
// 2.5 million tokens a day on the mini models). Turned on with OPENAI_FREE_TEXT=1 in Vercel. Never image models.
// A daily cap (OPENAI_FREE_TEXT_CAP, default 2,000,000 tokens, under the 2.5M free limit) stops it before it
// could cost money; after that, Gemini takes over until the next day (00:00 UTC).

const MODEL = () => process.env.OPENAI_TEXT_MODEL || "gpt-5.4-mini";
const CAP = () => Number(process.env.OPENAI_FREE_TEXT_CAP) || 2_000_000;
export const openaiTextOn = () => !!process.env.OPENAI_API_KEY && process.env.OPENAI_FREE_TEXT === "1";

// tokens used today (per server copy; Vercel can run a few copies, so the cap sits well under the free limit)
const day = () => new Date().toISOString().slice(0, 10);
const used = { day: day(), n: 0 };
function room(): boolean { if (used.day !== day()) { used.day = day(); used.n = 0; } return used.n < CAP(); }

// Gemini's schema uses "STRING"/"OBJECT"; JSON Schema wants lowercase
const low = (s: unknown): unknown => Array.isArray(s) ? s.map(low) : s && typeof s === "object"
  ? Object.fromEntries(Object.entries(s as Record<string, unknown>).map(([k, v]) => [k, k === "type" && typeof v === "string" ? v.toLowerCase() : low(v)]))
  : s;

export async function openaiJson<T>(prompt: string, schema: object, images: { mime: string; b64: string }[] = []): Promise<T> {
  if (!openaiTextOn()) throw new Error("off");
  if (!room()) throw new Error("cap");
  const content = images.length
    ? [{ type: "text", text: prompt }, ...images.map((im) => ({ type: "image_url", image_url: { url: `data:${im.mime};base64,${im.b64}`, detail: "low" } }))]
    : prompt;
  const r = await fetch(`${process.env.OPENAI_API_BASE || "https://api.openai.com"}/v1/chat/completions`, {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL(),
      messages: [{ role: "system", content: "Reply with one JSON object only, matching the schema." }, { role: "user", content }],
      response_format: { type: "json_schema", json_schema: { name: "out", schema: low(schema), strict: false } },
      max_completion_tokens: 4000,
    }),
    signal: AbortSignal.timeout(45000),
  }).catch(() => null);
  if (!r || !r.ok) throw new Error("openai-" + (r?.status || "network"));
  const j = await r.json().catch(() => null);
  used.n += Number(j?.usage?.total_tokens) || 0;
  const txt: string = j?.choices?.[0]?.message?.content || "";
  const a = txt.indexOf("{"), b = txt.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("empty");
  return JSON.parse(txt.slice(a, b + 1)) as T;
}
