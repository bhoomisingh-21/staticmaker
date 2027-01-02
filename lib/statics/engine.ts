// Draws a template from the library (/templates) in code, layer by layer, so "Make my version"
// gives the same layout as the static that was picked: the same text spots, sizes, fonts,
// colours, badges and product spot, filled with the user's product, logo, price and words.
// No image model is used. Every spec lives in lib/statics/specs/*.ts.
import type { AdData, Field, Size, Stage, Template } from "../templates/types";
import { esc, isLight, mix, on, rupee, off } from "../templates/kit";
import { PLATES } from "./plates";

// Box in percent of the ad: [left, top, width, height]. Height 0 = as tall as the words need.
export type B = [number, number, number, number?];
export type Font = "d" | "c" | "s" | "si" | "h" | "m" | "mo" | "i" | "r" | "g" | "p" | "pi" | "sc";
type Common = { b: B; r?: number; o?: number; z?: number };
export type Layer =
  // words: k = field key. s = size in % of the ad's width at the example's length
  | (Common & { t: "txt"; k: string; s: number; f?: Font; w?: number; c?: string; a?: "l" | "c" | "r"; u?: 1; lh?: number; ls?: number; bg?: string; pad?: number; hl?: string; v?: "t" | "m" | "b"; sh?: string; st?: string; i?: 1; n?: number })
  // the product photo (cut-out when the photo allows it)
  | (Common & { t: "pro"; sh?: 1 | 2; bg?: string; rad?: number; fill?: 1; bd?: string; flip?: 1 })
  // a lifestyle photo, or the product photo cropped to fill
  | (Common & { t: "pho"; rad?: number; bd?: string; dim?: number; sh?: 1; gray?: 1; ps?: B })
  // words on an arc (bend: how far the middle rises, in % of the box height; negative = smile)
  | (Common & { t: "arc"; k: string; s: number; f?: Font; w?: number; c?: string; bend?: number; u?: 1; st?: string })
  // shapes: rect / round / pill / burst / seal / tri, filled; bd = css border
  | (Common & { t: "box"; c: string; rad?: number; bd?: string; sh?: 1 | 2; shape?: "burst" | "seal" | "circle" | "tag" | "ticket" | "arch"; blur?: number })
  | (Common & { t: "logo"; a?: "l" | "c" | "r"; c?: string })
  | (Common & { t: "stars"; c?: string; n?: number })
  | (Common & { t: "ico"; n: Icon; c: string; c2?: string })
  // one item per line of field k, each with an icon
  | (Common & { t: "list"; k: string; s: number; f?: Font; w?: number; c?: string; ic?: Icon | "num" | "dot" | "none"; icc?: string; gap?: number; a?: "l" | "c"; card?: string; lh?: number; u?: 1; v?: "t" | "m" | "b" })
  // chat bubbles from field k: lines starting with ">" are the other person, others are "me"
  | (Common & { t: "chat"; k: string; s: number; me?: string; them?: string; mec?: string; themc?: string; f?: Font; rad?: number })
  // raw svg art (decorations), drawn in the box
  | (Common & { t: "svg"; d: string; vb?: string; keep?: 1 })
  // lines and rules
  | (Common & { t: "line"; c: string; dash?: 1 });

export type Icon = "check" | "cross" | "arrow" | "arrowL" | "arrowD" | "curl" | "curlL" | "heart" | "star" | "truck" | "gift" | "tag" | "clock" | "leaf" | "shield" | "spark" | "bolt" | "drop" | "sun" | "moon" | "diya" | "kite" | "flame" | "bell" | "phone" | "lock" | "plus" | "pin" | "chat" | "cart" | "fire" | "medal" | "lotus" | "om" | "rangoli";

export type Spec = {
  id: string;           // the library static it copies (s001, i042…)
  size: Size;           // its own shape
  bg: string;           // CSS background. $p $s $i $w = the brand's colours. "photo" = their photo fills the ad
  dim?: number;         // darkens a photo background (0–1)
  ps?: B;               // where the product goes when the photo background has only a cut-out product (no lifestyle photo)
  fit: string[];        // tone tags for picking (see lib/statics/fit.ts)
  w: Record<string, string>; // the example's words, one per field key; {product} {brand} {price} {was} {off} {site}
  L: Layer[];
  lab?: Record<string, string>; // field labels if the key name isn't clear
};

const LABEL: Record<string, string> = {
  head: "Headline", h2: "Second headline", sub: "Subheading", body: "Body text", cta: "Button", tag: "Small tag", kick: "Line above the headline",
  badge: "Badge", b2: "Second badge", price: "Price", was: "Old price", off: "Discount", code: "Code", q: "Question", a: "Answer", name: "Name", role: "Who they are",
  quote: "Quote", list: "List", l2: "Second list", foot: "Small print", date: "Date", brand: "Brand line", n1: "Big number", n2: "Second number", n3: "Third number",
  t1: "Label 1", t2: "Label 2", t3: "Label 3", t4: "Label 4", t5: "Label 5", t6: "Label 6", chat: "Chat", left: "Left side", right: "Right side", top: "Top line", note: "Note", handle: "Account name", greet: "Greeting", offer: "Offer",
};

const FONT: Record<Font, string> = {
  d: `font-family:var(--f-archivo,Archivo),Archivo,'Arial Black',sans-serif;font-weight:900;letter-spacing:-.03em`,
  c: `font-family:var(--f-archivo,Archivo),Archivo,'Arial Narrow',sans-serif;font-stretch:62%;font-weight:800;letter-spacing:-.01em`,
  g: `font-family:var(--f-archivo,Archivo),Archivo,sans-serif;font-stretch:112%;font-weight:700;letter-spacing:-.02em`,
  s: `font-family:var(--f-serif,'Instrument Serif'),'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.01em`,
  si: `font-family:var(--f-serif,'Instrument Serif'),'Instrument Serif',Georgia,serif;font-style:italic;font-weight:400`,
  h: `font-family:var(--f-caveat,Caveat),Caveat,cursive;font-weight:700`,
  m: `font-family:var(--f-marker,'Permanent Marker'),'Permanent Marker',cursive;font-weight:400`,
  mo: `font-family:var(--f-courier,'Courier Prime'),'Courier Prime','Courier New',monospace`,
  i: `font-family:var(--f-inter,Inter),Inter,system-ui,sans-serif`,
  p: `font-family:var(--f-playfair,'Playfair Display'),'Playfair Display',Georgia,serif;font-weight:700`,
  pi: `font-family:var(--f-playfair,'Playfair Display'),'Playfair Display',Georgia,serif;font-style:italic;font-weight:500`,
  sc: `font-family:var(--f-script,'Great Vibes'),'Great Vibes',cursive;font-weight:400`,
  r: `font-family:var(--f-baloo,'Baloo 2'),'Baloo 2',sans-serif;font-weight:800;letter-spacing:-.01em`,
};
const DEF_W: Partial<Record<Font, number>> = { i: 600, mo: 400, r: 800 };

// $p $s $i $w → the brand's colours; $p+ = light tint, $p- = dark shade
function col(c: string | undefined, d: AdData, dflt = "#141110"): string {
  if (!c) return dflt;
  return c.replace(/\$([psiw])([+-]?)/g, (_, k: string, t: string) => {
    const b = d.brand, v = k === "p" ? b.primary : k === "s" ? b.second : k === "i" ? b.ink : b.paper;
    return t === "+" ? mix(v, "#ffffff", 0.78) : t === "-" ? mix(v, "#000000", 0.45) : v;
  });
}

// A product name short enough for a headline: "Shree Kirtimukh Nazar Bhakshak Idol" → "Kirtimukh Idol".
// The full name stays everywhere else (and they can edit it); the layouts were designed for 2–3 word names.
export function adName(name = "") {
  let w = name.replace(/\s*[|(\[–—-].*$/, "").replace(/\s+(for|with|in|by)\s.*$/i, "").replace(/[,/]+/g, " ").split(/\s+/).filter(Boolean);
  while (w.length > 2 && /^(shree|shri|sri|shreeji|the|original|premium|pure|authentic|genuine|new|best|100%|natural|handmade)$/i.test(w[0])) w = w.slice(1);
  const t = w.join(" ");
  return w.length > 3 && t.length > 22 ? `${w[0]} ${w[w.length - 1]}` : t;
}
function slot(s: string, d: AdData) {
  const p = d.product, pct = off(p.price, p.was);
  return String(s ?? "")
    .replace(/\{product\}/gi, adName(p.name) || "our product").replace(/\{brand\}/gi, d.brand.name || "us")
    .replace(/\{site\}/gi, d.brand.site || (d.brand.name || "brand").toLowerCase().replace(/[^a-z0-9]+/g, "") + ".in")
    .replace(/\{price\}/gi, rupee(p.price) || "₹499").replace(/\{was\}/gi, rupee(p.was) || "₹799").replace(/\{off\}/gi, String(pct || 30));
}

// The example as the layout was designed for it: a typical product name, brand and price
const designed = (s: string) => String(s ?? "").replace(/\{product\}/gi, "Glow Serum").replace(/\{brand\}/gi, "glowe").replace(/\{site\}/gi, "glowe.in").replace(/\{price\}/gi, "₹499").replace(/\{was\}/gi, "₹799").replace(/\{off\}/gi, "30");

// *word* = highlighted, _word_ = struck out, \n = new line
function rich(s: string, hl?: string) {
  return esc(s)
    .replace(/\*([^*]+)\*/g, hl ? `<span style="color:${hl}">$1</span>` : "$1")
    .replace(/_([^_]+)_/g, `<s style="text-decoration-thickness:.07em;opacity:.75">$1</s>`)
    .replace(/\n/g, "<br>");
}

const SVGI: Record<Icon, string> = {
  check: `<path d="M5 12.5l4.5 4.5L19 7.5" stroke="CC" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  cross: `<path d="M6 6l12 12M18 6L6 18" stroke="CC" stroke-width="3" stroke-linecap="round"/>`,
  arrow: `<path d="M3 12h16M13 5l7 7-7 7" stroke="CC" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  arrowL: `<path d="M21 12H5M11 5l-7 7 7 7" stroke="CC" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  arrowD: `<path d="M12 3v16M5 13l7 7 7-7" stroke="CC" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  curl: `<path d="M3 6c6 12 12 14 17 10" stroke="CC" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M15 13.5l5.2 2.6-2.4 5" stroke="CC" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  curlL: `<path d="M21 6C15 18 9 20 4 16" stroke="CC" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M9 13.5l-5.2 2.6 2.4 5" stroke="CC" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  heart: `<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" fill="CC"/>`,
  star: `<path d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.6 6 20.9l1.3-6.7-5-4.7 6.8-.8z" fill="CC"/>`,
  truck: `<path d="M2 6h12v10H2zM14 9h4.5l3 3.5V16H14z" fill="none" stroke="CC" stroke-width="1.8" stroke-linejoin="round"/><circle cx="6" cy="17.5" r="1.8" fill="CC"/><circle cx="18" cy="17.5" r="1.8" fill="CC"/>`,
  gift: `<rect x="3" y="9" width="18" height="12" rx="1.5" fill="none" stroke="CC" stroke-width="1.8"/><path d="M2 9h20M12 9v12M12 9c-2-5-7-5-6-2s6 2 6 2zm0 0c2-5 7-5 6-2s-6 2-6 2z" fill="none" stroke="CC" stroke-width="1.8"/>`,
  tag: `<path d="M3 12V4h8l10 10-8 8z" fill="none" stroke="CC" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.5" cy="8" r="1.5" fill="CC"/>`,
  clock: `<circle cx="12" cy="12" r="9" fill="none" stroke="CC" stroke-width="1.8"/><path d="M12 7v5l3.5 2" stroke="CC" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  leaf: `<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8" fill="none" stroke="CC" stroke-width="1.8" stroke-linecap="round"/>`,
  shield: `<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke="CC" stroke-width="1.8"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="CC" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  spark: `<path d="M12 2l2 7.5L22 12l-8 2.5L12 22l-2-7.5L2 12l8-2.5z" fill="CC"/>`,
  bolt: `<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="CC"/>`,
  drop: `<path d="M12 3s7 7.5 7 12a7 7 0 01-14 0c0-4.5 7-12 7-12z" fill="CC"/>`,
  sun: `<circle cx="12" cy="12" r="4.5" fill="CC"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="CC" stroke-width="1.8" stroke-linecap="round"/>`,
  moon: `<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" fill="CC"/>`,
  diya: `<path d="M2 13c2 5 6 7 10 7s8-2 10-7z" fill="CC"/><path d="M12 12c-2-2-1.5-5 0-8 1.5 3 2 6 0 8z" fill="C2"/>`,
  kite: `<path d="M12 2l7 9-7 9-7-9z" fill="CC"/><path d="M12 2v18M5 11h14" stroke="C2" stroke-width="1"/><path d="M12 20c1 1.5-1 2.5 0 4" stroke="CC" stroke-width="1" fill="none"/>`,
  flame: `<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="CC"/>`,
  bell: `<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0" fill="none" stroke="CC" stroke-width="1.8"/>`,
  phone: `<rect x="6" y="2" width="12" height="20" rx="3" fill="none" stroke="CC" stroke-width="1.8"/><path d="M10 18.5h4" stroke="CC" stroke-width="1.8" stroke-linecap="round"/>`,
  lock: `<rect x="5" y="10" width="14" height="11" rx="2" fill="none" stroke="CC" stroke-width="1.8"/><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="CC" stroke-width="1.8"/>`,
  plus: `<path d="M12 4v16M4 12h16" stroke="CC" stroke-width="3" stroke-linecap="round"/>`,
  pin: `<path d="M12 22s7-7 7-12a7 7 0 00-14 0c0 5 7 12 7 12z" fill="CC"/><circle cx="12" cy="10" r="2.5" fill="C2"/>`,
  chat: `<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="CC" stroke-width="1.8" stroke-linejoin="round"/>`,
  cart: `<path d="M2 3h3l2.5 12h11L21 7H6.5" fill="none" stroke="CC" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9" cy="19.5" r="1.6" fill="CC"/><circle cx="17" cy="19.5" r="1.6" fill="CC"/>`,
  fire: `<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="CC"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-1.5 1-2.5 1.5-3 0 1 .5 1.5 1 1.5 0-1.5-.5-2.5.5-3.5z" fill="C2"/>`,
  medal: `<circle cx="12" cy="15" r="6" fill="CC"/><path d="M8 2l3 7M16 2l-3 7" stroke="CC" stroke-width="2"/><path d="M12 12l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="C2"/>`,
  lotus: `<path d="M12 20c-3-3-3-9 0-14 3 5 3 11 0 14zM12 20c-4-1-8-5-8-10 4 1 7 5 8 10zM12 20c4-1 8-5 8-10-4 1-7 5-8 10zM3 20h18" fill="CC" stroke="CC" stroke-width=".8"/>`,
  om: `<text x="12" y="19" font-size="20" text-anchor="middle" fill="CC" font-family="serif">ॐ</text>`,
  rangoli: `<g fill="CC"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="4" r="2.2"/><circle cx="12" cy="20" r="2.2"/><circle cx="4" cy="12" r="2.2"/><circle cx="20" cy="12" r="2.2"/><circle cx="6.3" cy="6.3" r="1.6"/><circle cx="17.7" cy="17.7" r="1.6"/><circle cx="6.3" cy="17.7" r="1.6"/><circle cx="17.7" cy="6.3" r="1.6"/></g>`,
};
export const icon = (n: Icon, c: string, c2 = "#ffffff") => `<svg viewBox="0 0 24 24" width="100%" height="100%" style="display:block;overflow:visible">${SVGI[n].replace(/CC|C2/g, (m) => (m === "CC" ? c : c2))}</svg>`;

const BURST = (n: number, inner: number) => { const pts: string[] = []; for (let i = 0; i < n * 2; i++) { const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? inner : 50; pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`); } return pts.join(" "); };

// Average glyph width (in em) of each font, to guess how many lines a text wraps to
const GLYPH: Record<Font, number> = { p: 0.56, pi: 0.5, sc: 0.42, d: 0.62, c: 0.43, g: 0.64, s: 0.44, si: 0.42, h: 0.42, m: 0.56, mo: 0.6, i: 0.54, r: 0.53 };
function linesAt(text: string, size: number, boxW: number, g: number) {
  return text.split("\n").reduce((n, ln) => n + Math.max(1, Math.ceil((ln.replace(/[*_]/g, "").length * size * g) / (boxW * 0.97))), 0);
}
// How big words can be: as big as the example, but small enough to wrap to no more lines than the example
// does (never below 45%). The example's own line breaks count, so a 2-line headline stays 2 lines.
function sized(base: number, sample: string, text: string, boxW = 0, f: Font = "i", up = false, ls = 0, n?: number) {
  if (!boxW) { const a = Math.max(1, sample.length), m = Math.max(1, text.length); return m <= a * 1.1 ? base : Math.max(base * 0.55, base * Math.sqrt((a * 1.1) / m)); }
  const g = GLYPH[f] * (up ? 1.2 : 1) + ls;
  const allowed = n || Math.max(linesAt(sample, base, boxW, g), sample.split("\n").length);
  let size = base;
  const longest = Math.max(1, ...text.replace(/[*_]/g, "").split(/\s+/).map((x) => x.length));
  while (size > base * 0.4 && (linesAt(text, size, boxW, g) > allowed || longest * size * g * 1.12 > boxW)) size *= 0.95;
  return size;
}

// The product with its free gift beside it: the product on the left, the gift and a small "+ FREE" tag in their
// own column on the right, so the tag never sits on the product
function giftPair(d: AdData, L: Extract<Layer, { t: "pro" }>, W: number, boxW: number) {
  const fs = Math.max(12, boxW * 0.052);
  return `<div style="position:absolute;left:0;top:0;width:66%;height:100%">${productImg(d, L, W)}</div><div style="position:absolute;right:0;bottom:0;width:32%;height:46%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end"><span style="${FONT.i};font-weight:800;font-size:${fs}px;line-height:1;color:${on(d.brand.primary)};background:${d.brand.primary};padding:${fs * 0.32}px ${fs * 0.6}px;border-radius:99px;margin-bottom:${fs * 0.35}px;white-space:nowrap">+ FREE GIFT</span><img src="${esc(d.product.gift!)}" alt="" style="width:100%;flex:1;min-height:0;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 ${W * 0.01}px ${W * 0.015}px rgba(0,0,0,.3))"></div>`;
}

// A soft shadow where a cut-out product touches the ground, so it sits in the scene instead of floating
const ground = (W: number) => `<div style="position:absolute;left:14%;right:14%;bottom:-1.2%;height:${Math.max(10, W * 0.028)}px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.42),rgba(0,0,0,.18) 55%,rgba(0,0,0,0));filter:blur(${W * 0.004}px)"></div>`;
function productImg(d: AdData, L: Extract<Layer, { t: "pro" }>, W: number) {
  const p = d.product;
  const flip = L.flip ? "transform:scaleX(-1);" : "";
  if (!p.image) return `<div style="width:100%;height:100%;display:grid;place-items:center;background:${mix(d.brand.primary, "#ffffff", 0.7)};border-radius:${(L.rad || 0) * W / 100}px"></div>`;
  const zoom = p.scale && p.scale !== 1 ? `transform:scale(${p.scale})${L.flip ? " scaleX(-1)" : ""};` : flip;
  if (p.cut) {
    const shadow = L.sh === 2 ? "filter:drop-shadow(0 4% 6% rgba(0,0,0,.45))" : L.sh ? `filter:drop-shadow(0 ${W * 0.018}px ${W * 0.02}px rgba(0,0,0,.28))` : "";
    // stands on the surface: the cut-out sits on the bottom of its spot over a soft contact shadow
    return `<div style="position:relative;width:100%;height:100%">${ground(W)}<img src="${esc(p.image)}" alt="" style="position:relative;width:100%;height:100%;object-fit:contain;object-position:center bottom;${zoom}${shadow}"></div>`;
  }
  // A photo with its own background: shown as a neat photo card in the product's spot (cropped to fill),
  // unless the layout asks for a plain box behind it (bg)
  const fill = L.fill || !L.bg;
  const bg = L.bg ? col(L.bg, d) : "#ffffff";
  const blend = !fill && isLight(bg) ? "mix-blend-mode:multiply;" : "";
  return `<div style="width:100%;height:100%;background:${bg};border-radius:${(L.rad ?? 3) * W / 100}px;overflow:hidden;${L.bd ? "border:" + L.bd + ";" : ""}${L.sh ? `box-shadow:0 ${W * 0.02}px ${W * 0.04}px -${W * 0.01}px rgba(0,0,0,.35);` : ""}"><img src="${esc(p.image)}" alt="" style="width:100%;height:100%;object-fit:${fill ? "cover" : "contain"};${blend}${zoom}"></div>`;
}

function photoImg(d: AdData, rad: number, W: number, extra = "") {
  const src = d.photo || d.product.image;
  if (!src) return `<div style="width:100%;height:100%;background:${mix(d.brand.primary, "#ffffff", 0.55)};border-radius:${rad * W / 100}px"></div>`;
  if (!d.photo && d.product.cut) // a cut-out on a soft brand-coloured backdrop, so it still reads as a photo
    return `<div style="width:100%;height:100%;border-radius:${rad * W / 100}px;overflow:hidden;background:radial-gradient(circle at 50% 42%, ${mix(d.brand.second, "#ffffff", 0.6)}, ${mix(d.brand.second, d.brand.primary, 0.3)});display:grid;place-items:center;${extra}"><img src="${esc(src)}" alt="" style="width:80%;height:80%;object-fit:contain;filter:drop-shadow(0 ${W * 0.025}px ${W * 0.025}px rgba(0,0,0,.3))"></div>`;
  return `<img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:${rad * W / 100}px;${extra}">`;
}

// A cut-out product and no lifestyle photo: a soft backdrop, with the product placed where the layout wants it
const backdrop = (d: AdData, dark = false) => dark ? `radial-gradient(ellipse at 50% 45%, ${mix(d.brand.primary, "#000000", 0.45)}, ${mix(d.brand.ink, "#000000", 0.5)})` : `radial-gradient(ellipse at 50% 45%, ${mix(d.brand.second, "#ffffff", 0.55)}, ${mix(d.brand.second, d.brand.primary, 0.3)})`;
const cutOnly = (d: AdData) => !d.photo && !!d.product.cut && !!d.product.image;
// No lifestyle photo, only the product's own photo (cut-out or not): a photo spot would just repeat the product
const noLife = (d: AdData) => !d.photo && !!d.product.image;
function placed(d: AdData, b: B, W: number, H: number, z: number) {
  const [x, y, w, h = 50] = b;
  if (d.product.gift && d.product.cut) { // the product plus its free gift, both cut out
    const fs = Math.max(12, w * W / 100 * 0.052), sh = `filter:drop-shadow(0 ${W * 0.015}px ${W * 0.02}px rgba(0,0,0,.3))`;
    return `<div style="position:absolute;left:${x * W / 100}px;top:${y * H / 100}px;width:${w * W / 100}px;height:${h * H / 100}px;z-index:${z}"><div style="position:absolute;left:0;top:0;width:66%;height:100%">${ground(W)}<img src="${esc(d.product.image)}" alt="" style="position:relative;width:100%;height:100%;object-fit:contain;object-position:center bottom;${sh}"></div><div style="position:absolute;right:0;bottom:0;width:32%;height:46%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end"><span style="${FONT.i};font-weight:800;font-size:${fs}px;line-height:1;color:${on(d.brand.primary)};background:${d.brand.primary};padding:${fs * 0.3}px ${fs * 0.6}px;border-radius:99px;margin-bottom:${fs * 0.3}px;white-space:nowrap">+ FREE GIFT</span><img src="${esc(d.product.gift)}" alt="" style="width:100%;flex:1;min-height:0;object-fit:contain;${sh}"></div></div>`;
  }
  return `<div style="position:absolute;left:${x * W / 100}px;top:${y * H / 100}px;width:${w * W / 100}px;height:${h * H / 100}px;z-index:${z}">${d.product.cut ? ground(W) : ""}<img src="${esc(d.product.image)}" alt="" style="position:relative;width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 ${W * 0.02}px ${W * 0.025}px rgba(0,0,0,.3))"></div>`;
}

// Templates whose own picture is used as the background, with the other brand's words, logo, product
// and people erased (made offline, free: public/statics/plate/<id>.webp). The words, logo, price and the
// user's product are drawn on top in the same spots, so the ad keeps the template's real look.
export const plateBase = { url: "/statics/plate/" };
const inBox = (b: B, x: number, y: number) => x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + (b[3] || 0);
export function renderSpec(sp: Spec, d: AdData, W: number, H: number): string {
  // A remix is the template's whole picture redrawn with this product and no words: like a plate, except on a
  // photo template, where the template's own boxes (shades behind words, labels) are still drawn on top
  const remix = d.remix || "";
  const isPhotoBg = sp.bg.startsWith("photo");
  const plate = !!remix || (PLATES.has(sp.id) && !(d as AdData & { noPlate?: boolean }).noPlate);
  const wordLayers = sp.L.filter((l) => l.t === "txt" || l.t === "list" || l.t === "chat");
  // in a plate, a box is drawn again only when it is a small label that holds words (the plate erased it)
  const textBg = (L: Layer) => (L.b[2] * (L.b[3] || 0) < 400) && wordLayers.some((t) => inBox(L.b, t.b[0] + t.b[2] / 2, t.b[1] + 1.5));
  const px = (v: number, of: number) => (v * of) / 100;
  const words = (k: string) => slot(d.t[k] ?? sp.w[k] ?? "", d);
  const out: string[] = [];
  const hasPro = sp.L.some((l) => l.t === "pro" && l.b[2] * (l.b[3] || l.b[2]) > 600); // a real product spot, not small thumbnails
  // A designed layout (bubbles, receipts, lines, cards): the smart fit may resize the product only. Its moves and
  // colour changes to the other pieces broke them (a badge away from its circle, white words on a label turned black)
  const designedL = !isPhotoBg && sp.L.filter((l) => ["box", "line", "svg", "ico", "chat", "list", "stars"].includes(l.t)).length >= 2;
  sp.L.forEach((L0, idx) => {
    const A = designedL && L0.t !== "pro" && L0.t !== "pho" ? undefined : d.adj?.L?.[idx];
    if (A?.hide && L0.t !== "pro") return;
    const L = (A ? { ...L0, b: [L0.b[0] + (A.dx || 0), L0.b[1] + (A.dy || 0), L0.b[2], L0.b[3]], ...("s" in L0 && A.s ? { s: (L0 as { s: number }).s * Math.max(0.6, Math.min(1.5, A.s)) } : {}), ...(A.c && /^#[0-9a-f]{6}$/i.test(A.c) && "c" in L0 ? { c: A.c } : {}) } : L0) as Layer;
    if (remix && !d.remixBg && (L.t === "pro" || L.t === "pho")) return; // the product and photos are in the remixed picture
    if (d.bare && (L.t === "txt" || L.t === "list" || L.t === "chat" || L.t === "arc" || L.t === "logo" || L.t === "pro" || L.t === "pho" || (L.t === "box" && textBg(L)))) return; // only the background and shapes
    if (plate && !(remix && isPhotoBg) && (L.t === "svg" || L.t === "line" || L.t === "ico" || L.t === "stars" || (L.t === "box" && !textBg(L)))) return; // already in the picture
    const [x, y, w, h = 0] = L.b;
    const pos = `--l:${L.t};position:absolute;left:${px(x, W)}px;top:${px(y, H)}px;width:${px(w, W)}px;${h ? `height:${px(h, H)}px;` : ""}${L.r ? `transform:rotate(${L.r}deg);` : ""}${L.o != null ? `opacity:${L.o};` : ""}z-index:${L.z ?? idx + 1};`;
    switch (L.t) {
      case "txt": {
        const text = words(L.k); if (!text.trim()) return;
        const f = L.f || "i";
        const bw = px(w, W) - (L.bg ? px(L.s, W) * 0.5 : 0), g = GLYPH[f] * (L.u ? 1.2 : 1) + (L.ls || 0);
        let lines = L.n, size = sized(px(L.s, W), designed(sp.w[L.k] ?? ""), text, bw, f, !!L.u, L.ls || 0, lines);
        // A long name that can't sit on one line even at 40% goes to two lines instead of being cut off
        if (lines === 1 && linesAt(text, size, bw, g) > 1) { lines = 2; size = Math.min(px(L.s, W) * 0.56, sized(px(L.s, W), designed(sp.w[L.k] ?? ""), text, bw, f, !!L.u, L.ls || 0, 2)); } // two lines in about the space of one
        const fw = L.w ?? DEF_W[f];
        const color = col(L.c, d);
        const just = L.v === "m" ? "center" : L.v === "b" ? "flex-end" : "flex-start";
        const align = L.a === "c" ? "center" : L.a === "r" ? "right" : "left";
        const inner = L.bg
          ? `<span style="background:${col(L.bg, d)};padding:${(L.pad ?? 0.12) * size}px ${(L.pad ?? 0.12) * size * 2}px;box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:${size * 0.06}px">${rich(text, L.hl ? col(L.hl, d) : undefined)}</span>`
          : rich(text, L.hl ? col(L.hl, d) : undefined);
        out.push(`<div style="${pos}display:flex;flex-direction:column;justify-content:${just};${h ? "overflow:hidden;" : ""}"><div style="${FONT[f]};${fw ? `font-weight:${fw};` : ""}font-size:${size.toFixed(1)}px;line-height:${L.lh ?? (f === "c" || f === "d" ? 1.02 : f === "s" || f === "si" || f === "p" || f === "pi" ? 1.08 : f === "sc" ? 1.15 : 1.22)};color:${color};text-align:${align};${L.u ? "text-transform:uppercase;" : ""}${L.ls != null ? `letter-spacing:${L.ls}em;` : ""}${L.i ? "font-style:italic;" : ""}${L.sh ? `text-shadow:${L.sh};` : ""}${L.st ? `-webkit-text-stroke:${L.st};` : ""}overflow-wrap:break-word;${lines === 1 ? "white-space:nowrap;overflow:hidden;" : lines ? `display:-webkit-box;-webkit-line-clamp:${lines};-webkit-box-orient:vertical;overflow:hidden;` : ""}">${L.n && L.n > 1 ? `<span>${inner}</span>` : inner}</div></div>`);
        return;
      }
      case "pro": {
        const big = w * (h || w) > 600 && sp.L.find((l) => l.t === "pro" && l.b[2] * (l.b[3] || l.b[2]) > 600) === L0;
        // The product's own space: no words or badge may sit on it. Where one would, the product steps aside
        // inside its spot (to the side that keeps the most room), so the badge sits beside it, not on it.
        if (big && h) {
          let [fx, fy, fw, fh] = [x, y, w, h];
          // Fitted to the product's own shape: a square frame in a spot drawn for a tall bottle gets a wider spot
          // (centred, same base), a wide product gets a taller one, so it is never drawn small in a big empty box
          const ar = d.product.cut ? d.product.ar : 0;
          if (ar && ar > 0) {
            const ba = (fw * W) / (fh * H);
            if (ar > ba * 1.15) { const nh = Math.min(fh * 1.45, (fw * W) / ar / H); fy = fy + fh - nh; fh = nh; }
            else if (ar < ba / 1.15) { const nw = Math.min(fw * 1.45, Math.min(100 - 4, (fh * H * ar) / W)); fx = Math.max(2, Math.min(98 - nw, fx + fw / 2 - nw / 2)); fw = nw; }
          }
          const P = d.adj?.pro; // the smart layout's own size and place for the product
          if (P) { const k = Math.max(0.6, Math.min(1.6, P.s || 1)); const cx = fx + fw / 2 + (P.dx || 0), by = fy + fh + (P.dy || 0); fw *= k; fh *= k; fx = Math.max(0, Math.min(100 - fw, cx - fw / 2)); fy = Math.max(0, by - fh); }
          const hOf = (l: Layer) => (l.b[3] || (l.t === "txt" ? ((l as { s?: number }).s || 4) * 1.3 * (W / H) * 2 : 0));
          for (const o of sp.L) {
            if (o === L0 || !(o.t === "txt" || o.t === "box" || o.t === "list") || (o.t === "box" && !textBg(o))) continue;
            if (o.t === "txt" && !words((o as { k: string }).k).trim()) continue;
            const ox = o.b[0], oy = o.b[1], ow = o.b[2], oh = hOf(o);
            const ix = Math.max(0, Math.min(fx + fw, ox + ow) - Math.max(fx, ox)), iy = Math.max(0, Math.min(fy + fh, oy + oh) - Math.max(fy, oy));
            if (ix * iy < fw * fh * 0.02) continue;
            const opts: [number, number, number, number][] = [
              [ox + ow, fy, fx + fw - (ox + ow), fh], [fx, fy, ox - fx, fh], [fx, oy + oh, fw, fy + fh - (oy + oh)], [fx, fy, fw, oy - fy]];
            const best = opts.filter((b) => b[2] > 0 && b[3] > 0).sort((a, b) => b[2] * b[3] - a[2] * a[3])[0];
            if (best && best[2] * best[3] >= fw * fh * 0.42) [fx, fy, fw, fh] = best;
          }
          if (fx !== x || fy !== y || fw !== w || fh !== h) {
            const p2 = `--l:pro;position:absolute;left:${px(fx, W)}px;top:${px(fy, H)}px;width:${px(fw, W)}px;height:${px(fh, H)}px;z-index:${L.z ?? idx + 1};`;
            if (d.product.gift && d.product.cut) out.push(`<div style="${p2}">${giftPair(d, L, W, px(fw, W))}</div>`);
            else out.push(`<div style="${p2}">${productImg(d, L, W)}</div>`);
            return;
          }
        }
        if (big && d.product.gift && d.product.cut) { // the product plus its free gift, both cut out
          out.push(`<div style="${pos}">${giftPair(d, L, W, px(w, W))}</div>`);
          return;
        }
        out.push(`<div style="${pos}">${productImg(d, L, W)}</div>`); return;
      }
      case "arc": {
        const text = words(L.k); if (!text.trim()) return;
        const bw = px(w, W), bh = px(h || 20, H), size = sized(px(L.s, W), designed(sp.w[L.k] ?? ""), text, bw * 1.15, L.f || "d", !!L.u, 0, 1), bend = ((L.bend ?? 60) / 100) * bh;
        const id = "arc" + sp.id + idx, f = L.f || "d";
        out.push(`<div style="${pos}height:${bh}px"><svg width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}" style="overflow:visible;display:block"><defs><path id="${id}" d="M 0 ${bh} Q ${bw / 2} ${bh - 2 * bend} ${bw} ${bh}"/></defs><text style="${FONT[f]};${L.w ? `font-weight:${L.w};` : ""}font-size:${size}px;${L.u ? "text-transform:uppercase;" : ""}" fill="${col(L.c, d)}" ${L.st ? `stroke="${col(L.st, d)}" stroke-width="${size * 0.08}" paint-order="stroke"` : ""}><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(text.replace(/[*_]/g, ""))}</textPath></text></svg></div>`);
        return;
      }
      case "pho":
        if (noLife(d) && hasPro && w * (h || w) > 2500) return; // no lifestyle photo: a big photo spot would show the product twice
        if (L.ps && cutOnly(d)) { out.push(`<div style="${pos}border-radius:${(L.rad || 0) * W / 100}px;background:${backdrop(d)}"></div>`, placed(d, L.ps, W, H, (L.z ?? idx + 1) + 0)); return; }
        out.push(`<div style="${pos}${L.bd ? "border:" + L.bd + ";" : ""}${L.sh ? `box-shadow:0 ${W * 0.02}px ${W * 0.05}px rgba(0,0,0,.35);` : ""}border-radius:${(L.rad || 0) * W / 100}px;overflow:hidden">${photoImg(d, L.rad || 0, W, L.gray ? "filter:grayscale(1) contrast(1.15);" : "")}${L.dim ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,${L.dim})"></div>` : ""}</div>`); return;
      case "box": {
        const c = col(L.c, d);
        if (L.shape === "burst" || L.shape === "seal") { // a starburst sticker (any fill, gradients too)
          const pts = BURST(L.shape === "burst" ? 14 : 24, L.shape === "burst" ? 38 : 45).split(" ").map((p) => p.split(",").map((v) => v + "%").join(" ")).join(",");
          out.push(`<div style="${pos}background:${c};clip-path:polygon(${pts})"></div>`);
          return;
        }
        const rad = L.shape === "circle" ? "50%" : L.shape === "arch" ? `${px(w, W) / 2}px ${px(w, W) / 2}px 0 0` : `${px(L.rad || 0, W)}px`;
        const clip = L.shape === "tag" ? "clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%);" : L.shape === "ticket" ? `-webkit-mask:radial-gradient(circle at 0 50%,transparent ${px(2.4, W)}px,#000 ${px(2.4, W) + 1}px) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,transparent ${px(2.4, W)}px,#000 ${px(2.4, W) + 1}px) right/51% 100% no-repeat;` : "";
        out.push(`<div style="${pos}background:${c};border-radius:${rad};${L.bd ? `border:${col(L.bd, d)};` : ""}${L.sh === 2 ? `box-shadow:0 ${W * 0.006}px 0 rgba(0,0,0,.9);` : L.sh ? `box-shadow:0 ${W * 0.012}px ${W * 0.035}px rgba(0,0,0,.22);` : ""}${L.blur ? `backdrop-filter:blur(${L.blur}px);` : ""}${clip}"></div>`);
        return;
      }
      case "logo": {
        const bh = px(h || 5, H), al = L.a === "c" ? "center" : L.a === "r" ? "flex-end" : "flex-start";
        const inner = d.brand.logo
          ? `<img src="${esc(d.brand.logo)}" alt="" style="height:100%;width:auto;max-width:100%;object-fit:contain;object-position:${al === "center" ? "center" : al === "flex-end" ? "right" : "left"}">`
          : `<span style="${FONT.d};font-size:${Math.min(bh * 0.7, px(w, W) / (Math.max(3, d.brand.name.length) * 0.62))}px;line-height:1;color:${col(L.c, d, d.brand.ink)};white-space:nowrap">${esc(d.brand.name)}</span>`;
        out.push(`<div style="${pos}height:${bh}px;display:flex;align-items:center;justify-content:${al}">${inner}</div>`);
        return;
      }
      case "stars": {
        const c = col(L.c, d, "#F5A623"), n = L.n ?? 5, sz = px(w, W) / 5.6;
        out.push(`<div style="${pos}display:flex;gap:${sz * 0.15}px">${Array.from({ length: 5 }, (_, i) => `<div style="width:${sz}px;height:${sz}px">${icon("star", i < n ? c : "#D9D2C7")}</div>`).join("")}</div>`);
        return;
      }
      case "ico": out.push(`<div style="${pos}height:${px(h || w, h ? H : W)}px">${icon(L.n, col(L.c, d), col(L.c2 || "#ffffff", d))}</div>`); return;
      case "line": out.push(h && w < 1
        ? `<div style="${pos}width:0;border-left:${Math.max(2, W * 0.003)}px ${L.dash ? "dashed" : "solid"} ${col(L.c, d)}"></div>`
        : `<div style="${pos}height:0;border-top:${Math.max(2, W * 0.003)}px ${L.dash ? "dashed" : "solid"} ${col(L.c, d)}"></div>`); return;
      case "svg": out.push(`<div style="${pos}"><svg viewBox="${L.vb || "0 0 100 100"}" width="100%" height="100%" preserveAspectRatio="${L.keep ? "xMidYMid meet" : "none"}" style="display:block;overflow:visible">${L.d.replace(/\$([psiw][+-]?)/g, (m) => col(m, d))}</svg></div>`); return;
      case "list": {
        const items = words(L.k).split(/\n+/).map((s) => s.trim()).filter(Boolean);
        const sample = slot(sp.w[L.k] ?? "", d).split(/\n+/).filter(Boolean);
        const longest = Math.max(...items.map((s) => s.length), 1), sl = Math.max(...sample.map((s) => s.length), 1);
        let size = px(L.s, W) * (longest > sl * 1.1 ? Math.max(0.6, Math.sqrt((sl * 1.1) / longest)) : 1);
        if (items.length > sample.length && sample.length) size *= Math.max(0.65, sample.length / items.length);
        const f = L.f || "i", c = col(L.c, d), icc = col(L.icc, d, c);
        const gap = px(L.gap ?? 1.6, H);
        const row = (s: string, i: number) => {
          const ic = L.ic === "none" ? "" : L.ic === "num" ? `<span style="${FONT.d};flex:none;width:${size * 1.5}px;height:${size * 1.5}px;border-radius:50%;background:${icc};color:${on(icc)};display:grid;place-items:center;font-size:${size * 0.8}px">${i + 1}</span>`
            : L.ic === "dot" ? `<span style="flex:none;width:${size * 0.4}px;height:${size * 0.4}px;border-radius:50%;background:${icc};margin-top:${size * 0.45}px"></span>`
            : `<span style="flex:none;width:${size * 1.15}px;height:${size * 1.15}px">${icon((L.ic || "check") as Icon, icc)}</span>`;
          return `<div style="display:flex;gap:${size * 0.55}px;align-items:${L.ic === "dot" ? "flex-start" : "center"};${L.a === "c" ? "justify-content:center;" : ""}${L.card ? `background:${col(L.card, d)};padding:${size * 0.55}px ${size * 0.8}px;border-radius:${size * 0.5}px;` : ""}">${ic}<span style="${FONT[f]};${DEF_W[f] ? `font-weight:${L.w ?? DEF_W[f]};` : L.w ? `font-weight:${L.w};` : ""}font-size:${size}px;line-height:${L.lh ?? 1.2};color:${c};${L.u ? "text-transform:uppercase;" : ""}">${rich(s)}</span></div>`;
        };
        out.push(`<div style="${pos}display:flex;flex-direction:column;gap:${gap}px;${h ? `justify-content:${L.v === "m" ? "center" : L.v === "b" ? "flex-end" : "flex-start"};` : ""}">${items.map(row).join("")}</div>`);
        return;
      }
      case "chat": {
        const msgs = words(L.k).split(/\n+/).map((s) => s.trim()).filter(Boolean);
        const size = px(L.s, W) * (msgs.join("").length > slot(sp.w[L.k] ?? "", d).length * 1.2 ? 0.85 : 1);
        const f = L.f || "i";
        const bubble = (m: string) => {
          const them = m.startsWith(">");
          const t = them ? m.slice(1).trim() : m.replace(/^</, "").trim();
          const bg = col(them ? L.them || "#E9E9EB" : L.me || "#0A84FF", d), fg = col(them ? L.themc || on(bg) : L.mec || on(bg), d);
          return `<div style="align-self:${them ? "flex-start" : "flex-end"};max-width:78%;background:${bg};color:${fg};${FONT[f]};font-weight:${f === "i" ? 500 : 400};font-size:${size}px;line-height:1.28;padding:${size * 0.5}px ${size * 0.75}px;border-radius:${size * (L.rad ?? 0.9)}px">${rich(t)}</div>`;
        };
        out.push(`<div style="${pos}display:flex;flex-direction:column;gap:${size * 0.45}px">${msgs.map(bubble).join("")}</div>`);
        return;
      }
    }
  });
  const isPhoto = isPhotoBg;
  const bg = remix
    ? `<img src="${esc(remix)}" alt="" style="position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover">${isPhoto && sp.dim ? `<div style="position:absolute;inset:0;z-index:0;background:rgba(0,0,0,${sp.dim})"></div>` : ""}`
    : plate
    ? `<img src="${esc(plateBase.url + sp.id + ".webp")}" alt="" style="position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover">${isPhoto && !hasPro && d.product.image ? placed(d, sp.ps || [18, 30, 64, 62], W, H, 0) : ""}`
    : !isPhoto ? "" : noLife(d) && hasPro // the product already has its own spot: a soft backdrop, not the product again
    ? `<div style="position:absolute;inset:0;z-index:0;background:${backdrop(d, !!sp.dim)}"></div>`
    : cutOnly(d)
    ? `<div style="position:absolute;inset:0;z-index:0;background:${backdrop(d, !!sp.dim)}"></div>${placed(d, sp.ps || [18, 30, 64, 62], W, H, 0)}`
    : `<div style="position:absolute;inset:0;z-index:0">${photoImg(d, 0, W)}${sp.dim ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,${sp.dim})"></div>` : ""}</div>`;
  return `<div class="ms${designedL ? " ms-keep" : ""}" style="width:${W}px;height:${H}px;background:${sp.bg.startsWith("photo") ? "#222" : col(sp.bg, d)}">${bg}${out.join("")}</div>`;
}

// A library spec as a Make template: same editor, same copywriter, same download
export function specTemplate(sp: Spec, meta: { name: string; stage: string; why: string }): Template {
  const keys = Object.keys(sp.w).filter((k) => (sp.w[k] || "").trim()); // empty keys only hold a box in place: not words to write
  const fields: Field[] = keys.map((k) => {
    const ex = sp.w[k] || "";
    const isList = sp.L.some((l) => (l.t === "list" || l.t === "chat") && l.k === k);
    const lines = ex.split("\n").length;
    return {
      key: k, label: sp.lab?.[k] || LABEL[k] || k, kind: isList ? "list" : ex.length > 90 ? "long" : "text",
      hint: `about ${ex.replace(/\s+/g, " ").length} characters${lines > 1 ? `, ${lines} lines` : ""}${sp.L.some((l) => l.t === "chat" && l.k === k) ? '; lines starting with ">" are the other person' : ""}${/\*/.test(ex) ? "; *stars* mark the coloured words" : ""}${/_[^_]+_/.test(ex) ? "; _underscores_ strike a word out" : ""}`,
    };
  });
  const stage: Stage = meta.stage === "tofu" || meta.stage === "mofu" || meta.stage === "bofu" ? meta.stage : "bofu";
  const usesPhoto = sp.bg.startsWith("photo") || sp.L.some((l) => l.t === "pho");
  return {
    id: "lib-" + sp.id, name: meta.name, stage, group: "native", inspired: [], why: meta.why, usesPhoto,
    fields, sample: { en: sp.w, hl: sp.w },
    render: (d, w, h) => renderSpec(sp, d, w, h),
    spec: sp,
  };
}
