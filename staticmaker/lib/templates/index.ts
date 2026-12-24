// The template catalogue: one list used by /templates (gallery) and /make (editor).
import type { AdData, Brand, Lang, Product, Size, Stage, Template } from "./types";
import { DIMS } from "./types";
import { off, rupee } from "./kit";
import { tofu } from "./tofu";
import { mofu } from "./mofu";
import { bofu } from "./bofu";
import { frameOf, lookOf } from "./variants";

export * from "./types";
// 39 original formats, each followed by its close copies (checked by rendering: only copies
// that clearly look different are listed)
const originals: Template[] = [...tofu, ...mofu, ...bofu];
const LOOKS_FOR: Record<string, ("dark" | "bold")[]> = {
  venn: ["dark", "bold"], guarantee: ["dark", "bold"], "review-hero": ["dark", "bold"], "us-vs-them": ["dark", "bold"],
  "finger-down": ["dark", "bold"], "results-timeline": ["dark", "bold"], "bundle-tiers": ["dark", "bold"], "before-after": ["dark", "bold"],
  "hype-vs-real": ["dark", "bold"], "stock-bar": ["dark"], "audience-callout": ["dark", "bold"], "stat-hero": ["dark", "bold"],
  "price-drop": ["dark", "bold"], receipt: ["bold"], "tweet-review": ["bold"], "sticky-note": ["bold"], "apology-letter": ["bold"],
  "missing-poster": ["bold"], "wanted-poster": ["bold"], "last-year-me": ["bold"], "search-autocomplete": ["bold"], billboard: ["bold"],
  "order-summary": ["bold"], "ingredient-callout": ["bold"],
};
const FRAMED = new Set(["native", "proof", "letter", "notes"]);
export const originalTemplates = originals;
export const templates: Template[] = originals.flatMap((t) => [
  t,
  ...(LOOKS_FOR[t.id] || []).map((k) => lookOf(t, k)),
  ...(FRAMED.has(t.group) ? [frameOf(t, "framed"), ...(t.id === "meme-caption" || t.id === "billboard" ? [] : [frameOf(t, "onphoto")])] : []),
]);
export const templateById = (id?: string | null) => templates.find((t) => t.id === id) || null;

export const STAGES: { id: Stage; name: string; job: string; tip: string }[] = [
  { id: "tofu", name: "TOFU · new people", job: "Stop the scroll. Name the problem or the audience.", tip: "Name the audience or the pain in the first line, and keep the product small." },
  { id: "mofu", name: "MOFU · thinking about it", job: "Build belief and handle doubt.", tip: "Pick one proof device per ad: a comparison, a timeline, a review or a mechanism." },
  { id: "bofu", name: "BOFU · ready to buy", job: "Give the reason to buy now.", tip: "Wrap the offer in a story (overstock, apology, last batch) instead of a plain discount tile." },
];

// The demo brand used in the gallery, before anyone adds their own product
export const demoBrand: Brand = { name: "glowe", primary: "#FF5A1F", second: "#FF8CC6", ink: "#17110D", paper: "#FFF7EC", site: "glowe.in" };
export const demoProduct: Product = { name: "Barrier Repair Serum", image: "/images/serum-still.jpg", price: 649, was: 899 };
export const demoPhoto = "/images/hero-studio.jpg";

// Sample words with {product} {brand} {price} {was} {off} {site} filled in
export function fillWords(tpl: Template, lang: Lang, p: Product, b: Brand): Record<string, string> {
  const base = (lang === "en" ? tpl.sample.en : tpl.sample.hl) || tpl.sample.en;
  const site = b.site || b.name.toLowerCase().replace(/[^a-z0-9]+/g, "") + ".in";
  const pct = off(p.price, p.was);
  const sub = (s: string) => s
    .replace(/\{product\}/g, p.name || "our product").replace(/\{brand\}/g, b.name || "us").replace(/\{site\}/g, site)
    .replace(/\{price\}/g, rupee(p.price) || "₹499").replace(/\{was\}/g, rupee(p.was) || "₹799").replace(/\{off\}/g, String(pct || 30));
  return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, sub(v)]));
}

export function renderAd(tpl: Template, d: AdData, size: Size): string {
  const [w, h] = DIMS[size];
  try { return tpl.render(d, w, h); } catch (e) {
    return `<div class="ms" style="width:${w}px;height:${h}px;display:grid;place-items:center;background:#fee;font:600 32px sans-serif;color:#900">Couldn't draw this template: ${String((e as Error).message || e).replace(/[<>&]/g, "")}</div>`;
  }
}

export function demoData(tpl: Template, lang: Lang = "en"): AdData {
  return { brand: demoBrand, product: demoProduct, photo: demoPhoto, lang, t: fillWords(tpl, lang, demoProduct, demoBrand) };
}
