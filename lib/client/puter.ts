// Free fallback engines through Puter.js ("user pays": each person uses their own free Puter
// account and allowance, so nothing is charged to you). Browser only. Always ONE image per click.
import type { PuterApi, PuterChatReply } from "./puter-types";
export type { PuterApi } from "./puter-types";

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
// Must be called from a click (pop-up)
export async function ensurePuter(): Promise<PuterApi> {
  const p = await loadPuter();
  if (!p.auth.isSignedIn()) { try { await p.auth.signIn(); } catch { /* closed */ } }
  if (!p.auth.isSignedIn()) throw new Error("Sign in to Puter (free) to use this engine.");
  return p;
}

function friendly(e: unknown): string {
  const x = (e || {}) as { message?: string; code?: string; error?: { message?: string; code?: string } };
  const code = x.code || x.error?.code || "";
  if (/insufficient_funds/.test(code) || /insufficient|funds|credit/i.test(x.message || x.error?.message || "")) return "Your free Puter allowance for this month is used up. Switch the engine to FLUX.2 klein (Cloudflare).";
  if (/moderation/.test(code)) return "Puter's safety filter blocked this one. Try different words.";
  return String(x.message || x.error?.message || "Puter couldn't make this image.").slice(0, 200);
}

// Keep results as data: URLs so they can be exported with the ad
async function toDataUrl(src: string): Promise<string> {
  if (src.startsWith("data:")) return src;
  try {
    const b = await (await fetch(src)).blob();
    return await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result)); f.onerror = rej; f.readAsDataURL(b); });
  } catch { return src; }
}

export async function puterPhoto(engine: string, prompt: string, ref: string | string[] | null, aspect: string): Promise<string> {
  const p = await ensurePuter();
  const opts: Record<string, unknown> = { model: PUTER_MODEL[engine] || PUTER_MODEL["puter-gemini"], aspect_ratio: aspect, quality: engine === "puter-openai" ? "medium" : "1K" };
  if (ref) opts.input_images = Array.isArray(ref) ? ref : [ref];
  try {
    const img = await p.ai.txt2img(prompt, opts);
    if (!img?.src) throw new Error("No image came back.");
    return await toDataUrl(img.src);
  } catch (e) { throw new Error(friendly(e)); }
}

// Turn any puter.ai.chat reply into plain text
export function puterText(r: PuterChatReply): string {
  if (typeof r === "string") return r;
  const c = r?.message?.content;
  if (Array.isArray(c)) return c.map((x) => x.text || "").join("");
  if (typeof c === "string") return c;
  return r?.toString?.() ?? "";
}

export async function puterJson(prompt: string): Promise<Record<string, string> | null> {
  const p = await ensurePuter();
  const text = puterText(await p.ai.chat(prompt + "\n\nReply with ONLY the JSON object, no other text."));
  const j = text.match(/\{[\s\S]*\}/);
  try { return j ? (JSON.parse(j[0]) as Record<string, string>) : null; } catch { return null; }
}

// Is Puter already signed in? (no pop-up: used to pick a free engine quietly)
export async function puterReady(): Promise<boolean> {
  try { const p = await Promise.race([loadPuter(), new Promise<never>((_, r) => setTimeout(() => r(new Error("slow")), 4000))]); return p.auth.isSignedIn(); } catch { return false; }
}
