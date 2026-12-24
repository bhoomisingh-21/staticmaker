// Things a person can add to ANY format by asking ("add my product photo", "put my logo on top"):
// drawn on top of the template, in a corner, clear of the Reels/Stories buttons.
import type { AdData, Size } from "./types";
import { esc, isLight, pad, tall } from "./kit";

export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type Extras = {
  product?: { corner: Corner; size: "s" | "m" | "l" } | null;
  logo?: { corner: Corner } | null;
};
export const CORNERS: Corner[] = ["top-left", "top-right", "bottom-left", "bottom-right"];
const DIM: Record<Size, [number, number]> = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920] };

// Does the template already show the product photo / the logo?
export const shows = (html: string, src?: string) => !!src && html.includes(esc(src));

const at = (c: Corner, w: number, h: number, m = 44) => {
  const P = tall(w, h) ? pad(w, h) : { t: m, b: m };
  const [v, hz] = c.split("-");
  return `${v === "top" ? `top:${P.t}px` : `bottom:${P.b}px`};${hz === "left" ? `left:${m}px` : `right:${m}px`}`;
};

export function addExtras(html: string, d: AdData, size: Size, ex?: Extras | null): string {
  if (!ex || (!ex.product && !ex.logo)) return html;
  const [w, h] = DIM[size];
  let over = "";
  if (ex.product && d.product.image) {
    const k = { s: 0.22, m: 0.3, l: 0.4 }[ex.product.size] * w;
    const tilt = ex.product.corner.endsWith("left") ? -4 : 4;
    over += `<div style="position:absolute;${at(ex.product.corner, w, h)};width:${k}px;height:${k}px;background:#fff;border-radius:${Math.round(k * 0.1)}px;padding:${Math.round(k * 0.05)}px;box-shadow:0 24px 50px -18px rgba(0,0,0,.45);transform:rotate(${tilt}deg);z-index:50"><img src="${esc(d.product.image)}" alt="" style="width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply"></div>`;
  }
  if (ex.logo) {
    const inner = d.brand.logo
      ? `<img src="${esc(d.brand.logo)}" alt="" style="height:58px;max-width:300px;object-fit:contain;display:block">`
      : `<span style="font:800 40px/1 var(--f-inter,Inter),Inter,sans-serif;color:${isLight(d.brand.primary) ? "#141414" : d.brand.primary}">${esc(d.brand.name)}</span>`;
    over += `<div style="position:absolute;${at(ex.logo.corner, w, h, 40)};background:rgba(255,255,255,.94);border-radius:999px;padding:16px 28px;box-shadow:0 10px 26px -12px rgba(0,0,0,.35);z-index:51">${inner}</div>`;
  }
  return `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${html}${over}</div>`;
}

// Rule-based reading of the common asks, so they work the same every time (even with no AI)
export function readAsk(text: string): { product?: Extras["product"] | "keep"; logo?: Extras["logo"] | "keep" } {
  const low = text.toLowerCase();
  const corner = (fallback: Corner): Corner => {
    const top = /\b(top|upar|above|header)\b/.test(low), bottom = /\b(bottom|neeche|below|footer)\b/.test(low);
    const left = /\b(left|baaye|baayein)\b/.test(low), right = /\b(right|daaye|daayein)\b/.test(low);
    const v = top ? "top" : bottom ? "bottom" : fallback.split("-")[0];
    const hz = left ? "left" : right ? "right" : fallback.split("-")[1];
    return `${v}-${hz}` as Corner;
  };
  const out: ReturnType<typeof readAsk> = {};
  const prod = /\b(product|item|bottle|jar|pack)\s*(photo|image|pic|picture|shot|img)\b|\b(show|add|include|put|use|place)\b[^.]{0,30}\b(product|my product)\b|\bproduct (in|inside|on) (it|the ad)\b/.test(low);
  const noProd = /\b(remove|hide|without|no|delete)\b[^.]{0,20}\bproduct\b/.test(low);
  if (noProd) out.product = null;
  else if (prod) out.product = { corner: corner("bottom-right"), size: /\b(big|bigger|large|larger|huge)\b/.test(low) ? "l" : /\b(small|smaller|tiny)\b/.test(low) ? "s" : "m" };
  const noLogo = /\b(remove|hide|without|no|delete)\b[^.]{0,20}\blogo\b/.test(low);
  if (noLogo) out.logo = null;
  else if (/\blogo\b/.test(low)) out.logo = { corner: corner("top-left") };
  return out;
}
