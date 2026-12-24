// Small building blocks shared by every template. Pure string functions, so templates
// render the same in the gallery, the editor preview and the PNG export.
import type { AdData } from "./types";

// ── text ──
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export const lines = (s: unknown) => String(s ?? "").split(/\n+/).map((x) => x.trim()).filter(Boolean);
// "Week 1 | Less redness" → ["Week 1", "Less redness"]
export const pair = (s: string) => { const i = s.indexOf("|"); return i < 0 ? [s.trim(), ""] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
// *word* → highlighted word
export const marks = (s: string, cls = "hl") => esc(s).replace(/\*([^*]+)\*/g, `<span class="${cls}">$1</span>`);
export const br = (s: string) => esc(s).replace(/\n/g, "<br>");
export const rupee = (n?: number | null) => (n ? "₹" + Math.round(n).toLocaleString("en-IN") : "");
export const off = (p?: number | null, w?: number | null) => (p && w && w > p ? Math.round((1 - p / w) * 100) : 0);

// Font size that shrinks as text gets longer: base px for `ideal` characters, never below `min`
export const fit = (text: string, base: number, ideal: number, min = base * 0.45) => {
  const n = Math.max(1, String(text || "").length);
  return Math.round(n <= ideal ? base : Math.max(min, base * Math.sqrt(ideal / n)));
};

// Largest size at which a single line fits a width (ratio = average glyph width in em)
export const fitLine = (text: string, width: number, max: number, ratio = 0.6) => Math.round(Math.min(max, width / (Math.max(1, String(text || "").length) * ratio)));

// ── colour ──
const rgb = (h: string) => { const x = h.replace("#", ""); const f = x.length === 3 ? x.split("").map((c) => c + c).join("") : x.padEnd(6, "0"); return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) || 0); };
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// The readable text colour on a background: the brand's ink, or white
export const on = (bg: string, ink = "#141110", light = "#FFFFFF") => (contrast(bg, ink) >= contrast(bg, light) ? ink : light);
export const mix = (a: string, b: string, t: number) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
export const isLight = (h: string) => lum(h) > 0.45;

// ── layout ──
// Safe areas: 9:16 keeps text clear of the Reels/Stories UI at the top and bottom
export const pad = (w: number, h: number) => (h / w > 1.6 ? { t: 230, b: 320, x: 72 } : { t: 64, b: 64, x: 64 });
export const tall = (w: number, h: number) => h / w > 1.6;
export const square = (w: number, h: number) => h / w < 1.1;

export function root(d: AdData, w: number, h: number, style: string, inner: string, extra = "") {
  return `<div class="ms${d.lang === "hi" ? " hi" : ""}${extra ? " " + extra : ""}" style="width:${w}px;height:${h}px;${style}">${inner}</div>`;
}

// ── brand + product ──
export function logo(d: AdData, height = 56, color?: string) {
  if (d.brand.logo) return `<img class="ms-logo" src="${esc(d.brand.logo)}" alt="" style="height:${height}px;max-width:${height * 5}px">`;
  return `<span class="fd" style="font-size:${Math.round(height * 0.72)}px;letter-spacing:-.03em;color:${color || d.brand.ink}">${esc(d.brand.name)}</span>`;
}

// The product photo in a box. `fill` crops to cover; otherwise the whole product shows (contain).
// On light backgrounds, a white-background photo blends in with `multiply`.
export function product(d: AdData, o: { w: number | string; h: number | string; r?: number; bg?: string; fill?: boolean; shadow?: boolean; style?: string } ) {
  const W = typeof o.w === "number" ? o.w + "px" : o.w, H = typeof o.h === "number" ? o.h + "px" : o.h;
  const bg = o.bg ?? "#FFFFFF";
  const blend = !o.fill && isLight(bg) ? "mix-blend-mode:multiply;" : "";
  const box = `width:${W};height:${H};border-radius:${o.r ?? 28}px;background:${bg};overflow:hidden;flex:none;${o.shadow ? "box-shadow:0 30px 60px -30px rgba(0,0,0,.45);" : ""}${o.style || ""}`;
  if (!d.product.image) return `<div style="${box};display:grid;place-items:center">${bottle(d.brand.primary)}</div>`;
  if (d.product.cut) { // cut-out product: no white box, it sits right on the ad with a soft shadow
    const free = `width:${W};height:${H};flex:none;${(o.style || "").replace(/border[^;]*;?|background[^;]*;?|box-shadow[^;]*;?/g, "")}`;
    const zoom = d.product.scale && d.product.scale !== 1 ? `transform:scale(${d.product.scale});` : "";
    return `<div style="${free}"><img src="${esc(d.product.image)}" alt="" style="width:100%;height:100%;object-fit:contain;${zoom}filter:drop-shadow(0 ${o.shadow ? 34 : 22}px ${o.shadow ? 30 : 22}px rgba(0,0,0,.28))"></div>`;
  }
  const zoom = d.product.scale && d.product.scale !== 1 ? `transform:scale(${Math.min(1.25, d.product.scale)});transform-origin:center;position:relative;z-index:2;` : ""; // a boxed photo grows less: the box would cover words
  return `<div style="${box};${zoom}"><img src="${esc(d.product.image)}" alt="" style="width:100%;height:100%;object-fit:${o.fill ? "cover" : "contain"};${blend}"></div>`;
}

// Lifestyle photo if there is one, else the product photo cropped to fill
export function photo(d: AdData, style: string) {
  const src = d.photo || d.product.image;
  if (!d.photo && d.product.cut) return `<div style="${style};background:radial-gradient(circle at 50% 45%, ${mix(d.brand.second, "#ffffff", 0.55)}, ${mix(d.brand.second, d.brand.primary, 0.25)});display:grid;place-items:center"><img src="${esc(src)}" alt="" style="width:78%;height:78%;object-fit:contain;filter:drop-shadow(0 30px 30px rgba(0,0,0,.3))"></div>`;
  if (!src) return `<div style="${style};background:${mix(d.brand.primary, "#ffffff", 0.6)};display:grid;place-items:center">${bottle(d.brand.primary)}</div>`;
  return `<img src="${esc(src)}" alt="" style="object-fit:cover;${style}">`;
}

// A simple product shape when there's no photo yet
export const bottle = (c: string) => `<svg viewBox="0 0 80 120" width="40%" height="60%" aria-hidden="true"><rect x="28" y="4" width="24" height="18" rx="4" fill="#141110"/><rect x="14" y="22" width="52" height="92" rx="16" fill="${c}"/><rect x="22" y="52" width="36" height="22" rx="4" fill="#fff" opacity=".85"/></svg>`;

export function stars(n = 5, size = 34, color = "#F5A623") {
  const s = (fill: string) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="${fill}" d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.6 6 20.9l1.3-6.7-5-4.7 6.8-.8z"/></svg>`;
  return `<span style="display:inline-flex;gap:${Math.round(size * 0.12)}px">${Array.from({ length: 5 }, (_, i) => s(i < Math.round(n) ? color : "#D9D2C7")).join("")}</span>`;
}

export const tick = (c: string, size = 40) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="11" fill="${c}"/><path d="M7 12.5l3.2 3.2L17 9" stroke="${on(c)}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const cross = (c: string, size = 40) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="11" fill="${c}"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
export const search = (c = "#5f6368", s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" style="flex:none"><circle cx="10.5" cy="10.5" r="6.5" stroke="${c}" stroke-width="2.2" fill="none"/><path d="M15.5 15.5L21 21" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
// Hand-drawn style arrow (for doodle formats)
export const arrow = (c: string, w = 160, flip = false) => `<svg width="${w}" height="${w * 0.6}" viewBox="0 0 160 96" aria-hidden="true" style="${flip ? "transform:scaleX(-1);" : ""}overflow:visible"><path d="M8 12 C 50 80, 100 90, 146 70" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M122 56 L148 70 L126 90" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const pill = (text: string, bg: string, fg: string, px = 30, style = "") => `<span style="display:inline-block;background:${bg};color:${fg};font:700 ${px}px/1 var(--f-inter,Inter),Inter,sans-serif;padding:${Math.round(px * 0.55)}px ${Math.round(px * 0.9)}px;border-radius:999px;white-space:nowrap;${style}">${esc(text)}</span>`;
export const initials = (name: string) => esc(name.split(/\s+/).map((x) => (x.match(/\p{L}|\p{N}/u) || [""])[0]).join("").slice(0, 2).toUpperCase());
export const avatar = (name: string, size: number, bg: string) => `<span style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};color:${on(bg)};display:grid;place-items:center;font:700 ${Math.round(size * 0.4)}px var(--f-inter,Inter),Inter,sans-serif;flex:none">${initials(name)}</span>`;
