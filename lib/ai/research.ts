// Server-only: Gemini with live Google Search ("grounding"). The model searches the web, reads what it finds
// and answers from it. We ask for JSON in the text and collect the pages it used as sources.
const RESEARCH_MODEL = process.env.GEMINI_RESEARCH_MODEL || "gemini-2.5-flash";
const MODELS = [...new Set([RESEARCH_MODEL, "gemini-3.5-flash", "gemini-3.1-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"])];

export type Source = { title: string; url: string };
export type Researched<T> = { data: T; sources: Source[]; searches: string[] };

function firstJson(text: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text)?.[1];
  const raw = fenced || text;
  const a = raw.indexOf("{"), b = raw.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("empty");
  return JSON.parse(raw.slice(a, b + 1));
}

type Gem = {
  candidates?: { content?: { parts?: { text?: string }[] }; groundingMetadata?: { webSearchQueries?: string[]; groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[];
};

// Throws an Error with a message a person can act on
export async function geminiResearch<T>(prompt: string, temperature = 0.8, images: { mime: string; b64: string }[] = []): Promise<Researched<T>> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("The free AI tools need GEMINI_API_KEY in Vercel (aistudio.google.com/apikey).");
  let last = "";
  const began = Date.now();
  let unsearched: Researched<T> | null = null; // the model sometimes answers without searching at all
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await fetch(`${process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com"}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts: [...images.map((im) => ({ inline_data: { mime_type: im.mime, data: im.b64 } })), { text: unsearched ? "You MUST run google_search at least 3 times before you answer.\n\n" + prompt : prompt }] }], tools: [{ google_search: {} }], generationConfig: { temperature } }),
      }).catch(() => null);
      if (!r) { last = "network"; break; }
      if (r.ok) {
        const j = (await r.json().catch(() => null)) as Gem | null;
        const c = j?.candidates?.[0];
        const text = (c?.content?.parts || []).map((p) => p.text || "").join("");
        try {
          const data = firstJson(text) as T;
          const seen = new Set<string>();
          const sources = (c?.groundingMetadata?.groundingChunks || []).map((g) => ({ title: g.web?.title || "", url: g.web?.uri || "" }))
            .filter((s) => s.url && !seen.has(s.title + s.url) && seen.add(s.title + s.url)).slice(0, 12);
          const out = { data, sources, searches: (c?.groundingMetadata?.webSearchQueries || []).slice(0, 8) };
          if (sources.length || out.searches.length) return out;
          if (unsearched || Date.now() - began > 30_000) return unsearched || out; // asked twice, or no time left
          unsearched = out; continue;
        } catch { last = "empty"; continue; }
      }
      const body = await r.text().catch(() => "");
      if (r.status === 400 && /API key|API_KEY/i.test(body)) throw new Error("The Gemini key isn't working. Make a new one at aistudio.google.com/apikey and put it in Vercel as GEMINI_API_KEY.");
      if (r.status === 401 || r.status === 403) throw new Error("The Gemini key was refused. Check GEMINI_API_KEY in Vercel.");
      last = String(r.status);
      if (r.status === 404 || r.status === 400) break; // this model can't search on this key: try the next one
      if (r.status === 429 || r.status >= 500) { await new Promise((res) => setTimeout(res, 800 * (attempt + 1))); continue; }
      break;
    }
  }
  if (unsearched) return unsearched;
  throw new Error(last === "429" ? "Lots of people are using this right now. Try again in a minute." : "The research didn't come back. Please try again.");
}

// Research when possible, write from knowledge when not. Google Search on a free Gemini key runs out quickly
// (and fails now and then); instead of showing an error, the tool still answers without search, from
// Cloudflare Workers AI or plain Gemini, and the page says it wasn't researched this time.
export type Answer<T> = Researched<T> & { offline?: boolean };
export async function researchOrWrite<T>(prompt: string, temperature = 0.8, images: { mime: string; b64: string }[] = []): Promise<Answer<T>> {
  let why: Error | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      const r = await researchOnce<T>(prompt, temperature, images);
      return r.sources.length || r.searches.length ? r : { ...r, offline: true }; // no search ran, so never call it researched
    } catch (e) { why = e as Error; }
  }
  const { copyJsonStrict, hasCopywriter } = await import("./text");
  if (!hasCopywriter() || images.length) throw why || new Error("The free AI tools need GEMINI_API_KEY (or Cloudflare keys) in Vercel.");
  const plain = prompt.replace(/Use Google Search[^\n]*\n?/gi, "")
    + "\n\nNOTE: web search is not available right now. Answer from what you know about this kind of product in India. Don't name specific sources, reviews or numbers you can't be sure of.";
  const data = await copyJsonStrict<T>(plain, { type: "OBJECT" }, temperature, 7000);
  return { data, sources: [], searches: [], offline: true };
}
// One grounded try that only retries a little, so the fallback kicks in fast
async function researchOnce<T>(prompt: string, temperature: number, images: { mime: string; b64: string }[]) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, rej) => { timer = setTimeout(() => rej(new Error("slow")), 70_000); }); // leave time for the backup
  try { return await Promise.race([geminiResearch<T>(prompt, temperature, images), late]); } finally { clearTimeout(timer); }
}
