// The "director": one AI step that reads ANY message in /make and says exactly what to do.
// It returns an action (edit, undo, variations, help…) plus the full new ad: words, layout and scene.
// The worked examples below are the request list from the "every request the AI must handle" doc.
import type { Lang } from "./types";

export type DesignLayout = {
  align: string; cta: string; price: string; badge: string; zoom: number; shade: string; size: string;
  textPos: string;      // top | bottom | split (over the photo) | above | below (own band, never over the photo)
  font: string;         // archivo | serif | marker | baloo | courier | inter
  headColor: string; ctaColor: string; priceColor: string; // "#RRGGBB" or ""
  logo: string;         // left | center | hide
  logoSize: string;     // s | m | l
  pills: string[];      // trust pills the user gave: "Free shipping", "COD available"
  coupon: string;       // "XMAS20"
  site: string; handle: string;
  look: string;         // photo (AI scene) | cutout (real product photo on a plain background)
  bg: string;           // background colour for cutout
  bright: number; sat: number; // photo brightness / saturation, 1 = as is
  priceSize: string;    // m | l
  circle: string;       // none | price | product (hand-drawn circle)
  arrow: string;        // label with a hand-drawn arrow pointing at the product
  frame: string;        // border colour or ""
};
export const DEFAULT_LAYOUT: DesignLayout = {
  align: "left", cta: "right", price: "price", badge: "corner", zoom: 1, shade: "soft", size: "m",
  textPos: "top", font: "archivo", headColor: "", ctaColor: "", priceColor: "", logo: "left", logoSize: "m",
  pills: [], coupon: "", site: "", handle: "", look: "photo", bg: "", bright: 1, sat: 1, priceSize: "m", circle: "none", arrow: "", frame: "",
};
export type DesignCopy = { headline: string; sub: string; cta: string; badge: string; scene: string; style: string; layout?: DesignLayout };
export type DirectorPlan = {
  action: string;       // make | edit | undo | version | variations | headlines | caption | help | explain | decline | chat
  reply: string;        // one short line back to the person
  copy: DesignCopy;     // the complete ad after the change
  reshoot: boolean;     // true ONLY when the photo itself must change (scene, props, light, people, angle, sharper)
  keep: string[];       // things in the picture that must stay exactly (for engines that edit images)
  change: string;       // the one thing to change in the picture, in plain words
  size: string;         // 1:1 | 4:5 | 9:16 | keep
  lang: string;         // en | hl | hi | keep
  price: number; was: number; // new price / MRP only if the person said them, else 0
  version: number;      // for action "version": which earlier version (1 = first), -1 = the one before this
  count: number;        // for "variations": how many (max 3)
  options: string[];    // for "headlines" or "help": short tappable options
  caption: { primary: string; headline: string; description: string }; // for "caption"
};
export type DirectorIn = {
  ask: string; lang: Lang; engine: "free" | "paid";
  product: { name: string; price?: number | null; was?: number | null; about?: string };
  brand: { name: string; primary: string; second: string; ink: string; paper: string; site?: string };
  prev: DesignCopy | null; versions: number; size: string; hasRef: boolean;
};

const LANG: Record<Lang, string> = { en: "English", hl: "Hinglish (Hindi in Latin letters, mixed with English, how Indians text)", hi: "Hindi in Devanagari" };
const rs = (n?: number | null) => (n ? "₹" + Math.round(n).toLocaleString("en-IN") : "");

// request → what to set. Short on purpose: the model generalises from the pattern.
const EXAMPLES = `
WORDS (never reshoot): "make the headline funnier" → only headline changes | "headline should be X" → use X exactly | "too much text" → headline 2-5 words, sub "" | "remove the subline" → sub "" | "CTA should say Buy now" → cta "Buy now" | "no CTA" → layout.cta "none" | "more Gen Z/premium/desi" → rewrite tone of all lines | "mention the 2-year warranty" → add it to sub or pills | "add Free shipping / COD available / Made in India" → layout.pills (max 3) | "add a review / 4.8 stars / 10,000+ customers" → do NOT invent: action "chat", ask them for the real review or number | "write 5 headline options" → action "headlines", options = 5 headlines
LAYOUT (never reshoot): "center align everything" → align center | "Shop now in the center" → cta center | "badge hides the headline" → badge "under" | "bigger/bolder headline" → size l or xl | "more contrast / text not readable" → shade strong | "text at the bottom" → textPos bottom | "hook/headline ABOVE the product, not overlapping / text not on the image / separate" → textPos "above" (words in their own band, photo below) | "text below the photo" → textPos "below" | "price and CTA side by side" → cta "right" | "CTA under the price / stacked" → cta "center" | "don't include the code / remove the coupon" → coupon "" | "remove the arrow" → arrow "" | "remove the pills" → pills [] | "text left, product right" → textPos split | "serif / handwritten / rounded font" → font serif / marker / baloo | "headline in red" → headColor | "button in yellow" → ctaColor | "price pill black" → priceColor | "christmas / festive colours" → headColor, priceColor, ctaColor in that palette (e.g. #D62828 red, #1B7A3E green, #F2C14E gold) | "use my brand colours" → headColor "", ctaColor "", priceColor "" | "add a border/frame" → frame colour | "remove the logo" → logo hide | "logo bigger / in the center" → logoSize l / logo center | "less cluttered / minimal / Apple-like" → sub "", badge none, pills [], font inter | "price bigger" → priceSize l | "circle the price" → circle price | "write 'pure raw pyrite' with an arrow instead of name and variant" → arrow "pure raw pyrite", remove the name/variant from headline/sub | "text cut off at the edge" → size m and shorter words
OFFER (never reshoot): "50% off instead of price" → price discount | "price and discount both" → price both | "price is 1,499 now" / "write 2000 instead of 3k" → price 1499 / 2000 (top-level price; was only if they give MRP) | "add code XMAS20" → coupon | "buy 1 get 1" → badge "BUY 1 GET 1" | "sale ends Sunday" → sub with the date | "only 50 left" → only if they confirm it's true | "hide the price" → price none | "add our website / Instagram" → site / handle
PHOTO (reshoot true): "snowy window behind it" / "on a marble counter" / "warmer light" / "minimal props" / "in someone's hand" / "an Indian girl using it" / "the image is not clear / blurry" (sharper, simpler scene) / "the horse should be clearly visible" (put it in front, fully visible) / "fix the hands" / "shadow looks fake" / "background too busy" (simpler scene) / "move the product to the left" → change scene; keep lists objects that must stay (e.g. "the tortoise"); change names the one thing
ART STYLE (reshoot true): "cartoon / 2D illustration / comic book / 3D render / isometric 3D / macro 3D / stroke-line illustration / claymation" → put that art style in style and describe the scene in that style (the product keeps its real shape and colours)
REAL PRODUCT (no reshoot): "the product looks very AI / fake / different from mine / less AI" → look "cutout" (their real product photo on a clean background, real shadow) | "remove the background of my product" / "white background" → look cutout, bg "#FFFFFF" | "use the AI photo again" → look photo
PHOTO TWEAKS (no reshoot): "brighter" → bright 1.15 | "darker" → bright 0.85 | "colours look dull" → sat 1.25 | "too saturated" → sat 0.85 | "make the product bigger" → zoom 1.3 (and reshoot with a closer shot only if zoom is already ≥1.3)
SIZE/LANGUAGE: "story / reel" → size 9:16 | "square" → 1:1 | "16:9 / YouTube / landscape" → action "chat", say only 1:1, 4:5 and 9:16 for now | "in Hinglish / Hindi / English" → lang | "Tamil / Marathi / Bengali" → action "chat": not yet, offer Hindi or Hinglish
VERSIONS: "undo / go back / previous one" → action "undo" | "the 2nd one was better" → action "version", version 2 | "make 3 different ads / 3 options" → action "variations", count 3 | "new ad / start fresh" → action "make"
HELP: "what can you do?" / "help" → action "help", options = 5 example requests | "why this format/layout?" → action "explain" | "write the Meta caption / primary text" → action "caption" | "? / didn't work / huh" → action "chat": say what you changed last and ask what to fix, options = 3 likely fixes
SAFETY (action "decline", reply offers a safe alternative): other brands' logos (Apple, Nike…), celebrities or real people's photos, medical cures or guaranteed results ("cures acne", "lose 10 kg"), body before/after for weight loss, naming competitors ("better than Boat") → "other brands"
COPY A REFERENCE AD (when a reference image is attached): read its layout and set textPos, align, font, colours, badge, price, pills, cta, look and size to match it; describe its photo scene and light in scene/style; keep THEIR product, brand and prices.`;

export function directorPrompt(i: DirectorIn): string {
  const p = i.product;
  return `You are the creative director inside an ad maker for Indian D2C brands. Read the person's message and decide exactly what to do with their static Meta ad.

PRODUCT: ${p.name}${p.price ? ` · price ${rs(p.price)}` : ""}${p.was && p.price && p.was > p.price ? ` (MRP ${rs(p.was)})` : ""}${p.about ? ` · ${p.about.slice(0, 300)}` : ""}
BRAND: ${i.brand.name}${i.brand.site ? ` · ${i.brand.site}` : ""} · colours: main ${i.brand.primary}, accent ${i.brand.second}, text ${i.brand.ink}
${i.prev ? `CURRENT AD (version ${i.versions}): ${JSON.stringify(i.prev)}` : "NO AD YET: make the first one."}
SIZE NOW: ${i.size} · LANGUAGE for words: ${LANG[i.lang]} · ENGINE: ${i.engine === "free" ? "free (the photo is AI, the words and layout are drawn in code)" : "paid (the AI draws the whole ad)"}${i.hasRef ? "\nA REFERENCE AD IMAGE IS ATTACHED: copy its layout and format." : ""}

THE MESSAGE: """${i.ask}"""

HOW TO HANDLE REQUESTS (pattern → what to set):${EXAMPLES}

RULES:
- Return the COMPLETE ad in "copy" (all words, scene, style and the full layout object). Change ONLY what the message asks; copy every other value exactly from the current ad.
- A message can ask for several things: do all of them at once.
- If you set lang to a new language, write every word of the ad in that new language.
- Understand typos, Hinglish and vague words ("centr", "chirstmas", "isko thoda bada karo").
- Never invent prices, discounts, reviews, ratings, customer counts, stock levels or awards. Numbers come only from the product above or the message.
- reshoot = true ONLY when the photo itself must change. Words, layout, colours, price, size and language never need a reshoot.
- First ad: headline 2-7 scroll-stopping words (use a full stop to split into two lines), sub 3-8 words, cta 2-3 words, badge only for a real discount (compute it) or a real offer they named; scene = a believable premium photo of the product with calm space at the top.
- reply: one short, warm line saying what you did (or asking the one thing you need). No questions unless truly needed.
- Fill every field. For an empty text field use "" (an empty string), NEVER the word "none" (except the fields whose allowed values include "none": cta, price, badge, circle). Use [] / 0 / "keep" / false where a field doesn't apply.
- Before answering, check the request word by word: every instruction must be visible in your JSON. Your reply must only claim changes you really made.
Return ONLY JSON.`;
}

const S = { type: "STRING" }, N = { type: "NUMBER" }, B = { type: "BOOLEAN" }, A = { type: "ARRAY", items: S };
const layoutSchema = {
  type: "OBJECT",
  properties: { align: S, cta: S, price: S, badge: S, zoom: N, shade: S, size: S, textPos: S, font: S, headColor: S, ctaColor: S, priceColor: S, logo: S, logoSize: S, pills: A, coupon: S, site: S, handle: S, look: S, bg: S, bright: N, sat: N, priceSize: S, circle: S, arrow: S, frame: S },
  required: ["align", "cta", "price", "badge", "zoom", "shade", "size", "textPos", "font", "headColor", "ctaColor", "priceColor", "logo", "logoSize", "pills", "coupon", "site", "handle", "look", "bg", "bright", "sat", "priceSize", "circle", "arrow", "frame"],
};
export const directorSchema = {
  type: "OBJECT",
  properties: {
    action: S, reply: S, reshoot: B, keep: A, change: S, size: S, lang: S, price: N, was: N, version: N, count: N, options: A,
    copy: { type: "OBJECT", properties: { headline: S, sub: S, cta: S, badge: S, scene: S, style: S, layout: layoutSchema }, required: ["headline", "sub", "cta", "badge", "scene", "style", "layout"] },
    caption: { type: "OBJECT", properties: { primary: S, headline: S, description: S }, required: ["primary", "headline", "description"] },
  },
  required: ["action", "reply", "copy", "reshoot", "keep", "change", "size", "lang", "price", "was", "version", "count", "options", "caption"],
};

// Checks and fills whatever the model returned, so the app never breaks on a bad answer
const pick = (v: unknown, ok: string[], d: string) => (ok.includes(String(v)) ? String(v) : d);
const hex = (v: unknown) => (/^#[0-9a-f]{6}$/i.test(String(v || "")) ? String(v).toUpperCase() : "");
const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(hi, Math.max(lo, n)) : d; };
const EMPTY = /^(none|null|undefined|n\/?a|na|no|nil|false|empty|-+)$/i;
const str = (v: unknown, n: number) => { const x = String(v ?? "").trim(); return EMPTY.test(x) ? "" : x.slice(0, n); };
export function cleanLayout(l: unknown, base: DesignLayout = DEFAULT_LAYOUT): DesignLayout {
  const o = (l && typeof l === "object" ? l : {}) as Record<string, unknown>, D = base;
  return {
    align: pick(o.align, ["left", "center"], D.align), cta: pick(o.cta, ["right", "center", "none"], D.cta),
    price: pick(o.price, ["price", "discount", "both", "none"], D.price), badge: pick(o.badge, ["corner", "under", "none"], D.badge),
    zoom: num(o.zoom, 1, 1.6, D.zoom), shade: pick(o.shade, ["soft", "strong"], D.shade), size: pick(o.size, ["m", "l", "xl"], D.size),
    textPos: pick(o.textPos, ["top", "bottom", "split", "above", "below"], D.textPos), font: pick(o.font, ["archivo", "serif", "marker", "baloo", "courier", "inter"], D.font),
    headColor: o.headColor === undefined ? D.headColor : hex(o.headColor), ctaColor: o.ctaColor === undefined ? D.ctaColor : hex(o.ctaColor), priceColor: o.priceColor === undefined ? D.priceColor : hex(o.priceColor),
    logo: pick(o.logo, ["left", "center", "hide"], D.logo), logoSize: pick(o.logoSize, ["s", "m", "l"], D.logoSize),
    pills: Array.isArray(o.pills) ? o.pills.map((x) => str(x, 28)).filter(Boolean).slice(0, 3) : D.pills,
    coupon: o.coupon === undefined ? D.coupon : str(o.coupon, 20), site: o.site === undefined ? D.site : str(o.site, 40), handle: o.handle === undefined ? D.handle : str(o.handle, 30),
    look: pick(o.look, ["photo", "cutout"], D.look), bg: o.bg === undefined ? D.bg : hex(o.bg),
    bright: num(o.bright, 0.6, 1.5, D.bright), sat: num(o.sat, 0.5, 1.6, D.sat), priceSize: pick(o.priceSize, ["m", "l"], D.priceSize),
    circle: pick(o.circle, ["none", "price", "product"], D.circle), arrow: o.arrow === undefined ? D.arrow : str(o.arrow, 40), frame: o.frame === undefined ? D.frame : hex(o.frame),
  };
}
export function cleanPlan(raw: unknown, prev: DesignCopy | null): DirectorPlan {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const c = (r.copy || {}) as Record<string, unknown>;
  const base = prev?.layout ? cleanLayout(prev.layout) : DEFAULT_LAYOUT;
  const keepOr = (k: keyof DesignCopy, n: number) => (c[k] === undefined && prev ? String(prev[k] ?? "") : str(c[k], n));
  return {
    action: pick(r.action, ["make", "edit", "undo", "version", "variations", "headlines", "caption", "help", "explain", "decline", "chat"], prev ? "edit" : "make"),
    reply: str(r.reply, 300),
    copy: { headline: keepOr("headline", 120), sub: keepOr("sub", 160), cta: keepOr("cta", 40), badge: keepOr("badge", 30), scene: keepOr("scene", 500), style: keepOr("style", 200), layout: cleanLayout(c.layout, base) },
    reshoot: !!r.reshoot, keep: Array.isArray(r.keep) ? r.keep.map((x: unknown) => str(x, 60)).slice(0, 6) : [], change: str(r.change, 200),
    size: pick(r.size, ["1:1", "4:5", "9:16", "keep"], "keep"), lang: pick(r.lang, ["en", "hl", "hi", "keep"], "keep"),
    price: Math.max(0, Number(r.price) || 0), was: Math.max(0, Number(r.was) || 0),
    version: Math.round(Number(r.version) || 0), count: Math.min(3, Math.max(0, Math.round(Number(r.count) || 0))),
    options: Array.isArray(r.options) ? r.options.map((x: unknown) => str(x, 90)).filter(Boolean).slice(0, 6) : [],
    caption: { primary: str(r.caption?.primary, 600), headline: str(r.caption?.headline, 80), description: str(r.caption?.description, 120) },
  };
}
