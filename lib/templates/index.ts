// The template catalogue: one list used by /templates (gallery) and /make (editor).
import type { AdData, Brand, Lang, Product, Size, Stage, Template } from "./types";
import { DIMS } from "./types";
import { off, rupee } from "./kit";
import { tofu } from "./tofu";
import { mofu } from "./mofu";
import { bofu } from "./bofu";
import { boardTofu } from "./board-tofu";
import { boardMofu } from "./board-mofu";
import { boardBofu } from "./board-bofu";
import { moreTofu, moreMofu, moreBofu } from "./board-more";
import { newTofu, newMofu, newBofu } from "./board-new";
import { extraTofu, extraMofu, extraBofu } from "./board-extra";
import { DEMO_PRODUCTS, DEMO_WORDS, type DemoCat } from "./demos";

export * from "./types";
// The original formats, then the ones added from the "98 Static Ads" inspiration board
// Formats from board-more that repeat an idea already here are left out, so every format in the gallery is different
const REPEATS = new Set(["lifestyle-quiet", "ugc-caption", "warning-headline", "price-compare", "benefit-checklist", "big-discount", "huge-price"]);
const extra = (list: Template[]) => list.filter((t) => !REPEATS.has(t.id));
export const templates: Template[] = [
  ...tofu, ...boardTofu, ...extra(moreTofu), ...newTofu, ...extraTofu,
  ...mofu, ...boardMofu, ...extra(moreMofu), ...newMofu, ...extraMofu,
  ...bofu, ...boardBofu, ...extra(moreBofu), ...newBofu, ...extraBofu,
];
import { codedTemplates } from "../statics/coded";
import { adName } from "../statics/engine";
export { codedTemplates };
// Formats, and every library static coded to match its picture (ids "lib-s001"…)
export const templateById = (id?: string | null) => (id ? templates.find((t) => t.id === id) || codedTemplates.find((t) => t.id === id) || null : null);

export const STAGES: { id: Stage; name: string; job: string; tip: string }[] = [
  { id: "tofu", name: "TOFU · new people", job: "Stop the scroll. Name the problem or the audience.", tip: "Name the audience or the pain in the first line, and keep the product small." },
  { id: "mofu", name: "MOFU · thinking about it", job: "Build belief and handle doubt.", tip: "Pick one proof device per ad: a comparison, a timeline, a review or a mechanism." },
  { id: "bofu", name: "BOFU · ready to buy", job: "Give the reason to buy now.", tip: "Wrap the offer in a story (overstock, apology, last batch) instead of a plain discount tile." },
];

// The demo brand used in the gallery, before anyone adds their own product
export const demoBrand: Brand = { name: "glowe", primary: "#1C1C1C", second: "#E9DCC8", ink: "#141414", paper: "#F6F1EA", site: "glowe.in" };
// Example brands for the previews, so the gallery looks like many real brands' ads
// (not everything in makestatics orange). Each template always gets the same one.
const DEMO_LOOKS: Omit<Brand, "name" | "site">[] = [
  { primary: "#1C1C1C", second: "#E9DCC8", ink: "#141414", paper: "#F6F1EA" }, // black + cream
  { primary: "#4F6F52", second: "#DCE6D5", ink: "#1E2A1E", paper: "#F4F6F0" }, // sage
  { primary: "#1F3A5F", second: "#F2C14E", ink: "#0E1726", paper: "#F5F7FA" }, // navy + gold
  { primary: "#B4566B", second: "#F6D6DC", ink: "#2A1A1E", paper: "#FFF6F7" }, // blush
  { primary: "#5B4BC4", second: "#E3DDFB", ink: "#1B1633", paper: "#F7F5FF" }, // lilac
  { primary: "#0F7C79", second: "#CDEDEA", ink: "#0C2726", paper: "#F3FAF9" }, // teal
  { primary: "#2B2B2B", second: "#D7E36B", ink: "#151515", paper: "#FAFAF7" }, // mono + lime
  { primary: "#8A5A3C", second: "#EEDFCF", ink: "#2B1D14", paper: "#FBF7F2" }, // coffee
];
export function demoBrandFor(id: string): Brand {
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { ...demoBrand, ...DEMO_LOOKS[h % DEMO_LOOKS.length] };
}
export const demoProduct: Product = { name: "Barrier Repair Serum", image: "/images/serum-still.jpg", price: 649, was: 899 };
export const demoPhoto = "/images/hero-studio.jpg";

// Sample words with {product} {brand} {price} {was} {off} {site} filled in
export function fillWords(tpl: Template, lang: Lang, p: Product, b: Brand): Record<string, string> {
  const base = (lang === "en" ? tpl.sample.en : tpl.sample.hl) || tpl.sample.en;
  return fillSlots(base, tpl.id.startsWith("lib-") ? { ...p, name: adName(p.name) } : p, b); // library layouts were designed for 2–3 word names
}
// {product} {brand} {price} {was} {off} {site} → the real values (also used on AI-written words)
export function fillSlots(words: Record<string, string>, p: Product, b: Brand): Record<string, string> {
  const site = b.site || b.name.toLowerCase().replace(/[^a-z0-9]+/g, "") + ".in";
  const pct = off(p.price, p.was);
  const sub = (s: string) => String(s ?? "")
    .replace(/\{product\}/gi, p.name || "our product").replace(/\{brand\}/gi, b.name || "us").replace(/\{site\}/gi, site)
    .replace(/\{price\}/gi, rupee(p.price) || "₹499").replace(/\{was\}/gi, rupee(p.was) || "₹799").replace(/\{off\}/gi, String(pct || 30));
  return Object.fromEntries(Object.entries(words).map(([k, v]) => [k, sub(v)]));
}

export function renderAd(tpl: Template, d: AdData, size: Size): string {
  const [w, h] = DIMS[size];
  try { return tpl.render(d, w, h); } catch (e) {
    return `<div class="ms" style="width:${w}px;height:${h}px;display:grid;place-items:center;background:#fee;font:600 32px sans-serif;color:#900">Couldn't draw this template: ${String((e as Error).message || e).replace(/[<>&]/g, "")}</div>`;
  }
}

export function demoData(tpl: Template, lang: Lang = "en"): AdData {
  // Each preview shows one of a few example brands (sneakers, soda, froyo, skincare), never ours
  const [cat, words] = DEMO_WORDS[tpl.id] || ["skin" as DemoCat, undefined];
  const ex = DEMO_PRODUCTS[cat];
  const brand = { ...demoBrandFor(tpl.id), name: ex.brand, site: ex.site };
  const t2 = words ? { ...tpl, sample: { en: { ...tpl.sample.en, ...words }, hl: { ...tpl.sample.hl, ...words } } } : tpl;
  return { brand, product: ex.product, photo: ex.photo, lang, t: fillWords(t2, lang, ex.product, brand) };
}
