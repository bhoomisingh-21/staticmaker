// Free test engines through Puter.js ("user pays": each person signs in to their own free Puter
// account, so nothing is charged to you). Runs in the browser: same prompts, same inputs
// (current ad, real product photo, logo, reference ad) as the paid engines on the server.
import { proxied, shrink } from "./helpers";

type PuterImg = { src: string };
type PuterApi = {
  auth: { isSignedIn: () => boolean; signIn: () => Promise<unknown> };
  ai: {
    txt2img: (prompt: string, opts: Record<string, unknown>) => Promise<PuterImg>;
    chat: (prompt: string, image?: string | Record<string, unknown>, opts?: Record<string, unknown>) => Promise<unknown>;
  };
};
declare global { interface Window { puter?: PuterApi } }

export const PUTER_MODEL: Record<string, string> = {
  "puter-gemini": "google/gemini-nano-banana-2.1",
  "puter-openai": "gpt-image-2.6-flare",
};

let loading: Promise<PuterApi> | null = null;
export function loadPuter(): Promise<PuterApi> {
  if (window.puter) return Promise.resolve(window.puter);
  if (!loading) loading = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://js.puter.com/v2/"; s.async = true;
    s.onload = () => (window.puter ? res(window.puter) : rej(new Error("Puter didn't load.")));
    s.onerror = () => { loading = null; rej(new Error("Couldn't load Puter. Check your internet.")); };
    document.head.appendChild(s);
  });
  return loading;
}
export async function puterSignedIn(): Promise<boolean> {
  try { return (await loadPuter()).auth.isSignedIn(); } catch { return false; }
}
// Must run from a click (browsers block pop-ups otherwise)
export async function puterSignIn(): Promise<boolean> {
  const p = await loadPuter();
  try { await p.auth.signIn(); } catch { /* closed */ }
  return p.auth.isSignedIn();
}

// Any image we have (web address, data URL) → a small data URL Puter can send to the model
export async function asInput(src: string | undefined, max = 1024): Promise<string | null> {
  if (!src) return null;
  try { return await shrink(proxied(src), max, 0.9); } catch { return null; }
}

function friendly(e: unknown): string {
  const x = (e || {}) as { message?: string; code?: string; errorCode?: string; error?: { message?: string; code?: string } };
  const code = x.errorCode || x.code || x.error?.code || "";
  if (/insufficient_funds/.test(code) || /insufficient/i.test(x.message || "")) return "Your free Puter credit has run out. Try the other free engine, or come back later.";
  if (/moderation/.test(code)) return "Puter's safety filter blocked this one. Try different words.";
  if (/upstream_failed/.test(code)) return "The model was busy. Tap Try again.";
  return String(x.message || x.error?.message || "Puter couldn't make this image.").slice(0, 200);
}

async function toDataUrl(src: string): Promise<string> {
  if (src.startsWith("data:")) return src;
  try {
    const r = await fetch(src); const b = await r.blob();
    return await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result)); f.onerror = rej; f.readAsDataURL(b); });
  } catch { return src; } // still viewable and downloadable from the hosted link
}

export async function puterImage(engine: string, prompt: string, images: string[], aspect: string): Promise<string> {
  const p = await loadPuter();
  const openai = engine === "puter-openai";
  const opts: Record<string, unknown> = { model: PUTER_MODEL[engine] || PUTER_MODEL["puter-gemini"], aspect_ratio: aspect, quality: openai ? "medium" : "1K" };
  if (images.length) opts.input_images = images;
  try {
    const img = await p.ai.txt2img(prompt, opts);
    if (!img?.src) throw new Error("No image came back.");
    return await toDataUrl(img.src);
  } catch (e) {
    throw new Error(friendly(e));
  }
}

// Concepts through Puter's free chat when the server has no Gemini key
export async function puterJson<T>(prompt: string, image?: string | null): Promise<T | null> {
  try {
    const p = await loadPuter();
    const ask = prompt + '\n\nReply with ONLY valid JSON in this exact shape, no other text: {"concepts":[{"title":"","angle":"","why":"","scene":"","composition":"","style":"","copy":{"headline":"","sub":"","badge":"","cta":""},"primary":""}]}';
    const r = image ? await p.ai.chat(ask, image) : await p.ai.chat(ask);
    const text = typeof r === "string" ? r : String((r as { message?: { content?: unknown } })?.message?.content ?? (r as { toString?: () => string })?.toString?.() ?? "");
    const flat = Array.isArray((r as { message?: { content?: unknown } })?.message?.content) ? ((r as { message: { content: { text?: string }[] } }).message.content.map((c) => c.text || "").join("")) : text;
    const m = flat.match(/\{[\s\S]*\}/);
    return m ? (JSON.parse(m[0]) as T) : null;
  } catch {
    return null;
  }
}
