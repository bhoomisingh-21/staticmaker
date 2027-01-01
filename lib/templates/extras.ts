// Things a person can add to ANY format by asking ("add my product photo", "put my logo on top"):
// drawn on top of the template, in a corner, clear of the Reels/Stories buttons.
import type { AdData, Size } from "./types";
import { esc, isLight, pad, tall } from "./kit";

export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type Extras = {
  // x/y/k: an exact free spot found by measuring the words (pixels in the 1080-wide ad);
  // band: no free spot, so the ad is shrunk a little and the photo gets its own strip at the bottom
  product?: { corner: Corner; size: "s" | "m" | "l"; pinned?: boolean; x?: number; y?: number; k?: number; kh?: number; band?: { bg: string } } | null; // pinned: they named the corner
  logo?: { corner: Corner } | null;
  scale?: number; // "make the product bigger": the format's own product photo, scaled (1 = as designed)
  // "add a CTA shop now and 25% off free shipping below it": a real button, with the offer as its own line under it.
  // y: where it goes (pixels in the 1080-wide ad), worked out per size from where the words are, so it never covers them
  cta?: { label: string; offer?: string; y?: number } | null;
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
  if (!ex || (!ex.product && !ex.logo && !ex.cta)) return html;
  const [w, h] = DIM[size];
  let over = "";
  const P = ex.product;
  if (P?.band && d.product.image) { // shrink the ad, give the photo a strip of its own: nothing can be covered
    const bandH = Math.round(h * (tall(w, h) ? 0.2 : 0.24)), f = (h - bandH) / h, sw = w * f;
    const bg = P.band.bg || d.brand.paper, ink = isLight(bg) ? "#141414" : "#FFFFFF";
    const safe = tall(w, h) ? Math.round(pad(w, h).b * 0.6) : 0, ph = bandH - 40 - safe;
    const price = d.product.price ? "₹" + Math.round(d.product.price).toLocaleString("en-IN") : "";
    const logo = ex.logo ? addExtras("", d, size, { logo: ex.logo }).replace(/^<div[^>]*>|<\/div>$/g, "") : "";
    return `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden;background:${bg}">
      <div style="position:absolute;left:${(w - sw) / 2}px;top:0;width:${w}px;height:${h}px;transform:scale(${f});transform-origin:top left;border-radius:0 0 24px 24px;overflow:hidden">${html}</div>
      <div style="position:absolute;left:0;right:0;bottom:${safe}px;height:${bandH - safe}px;display:flex;align-items:center;justify-content:center;gap:28px;padding:0 50px">
        <div style="width:${ph}px;height:${ph}px;flex:none;${d.product.cut ? "" : "background:#fff;border-radius:22px;padding:10px;box-shadow:0 14px 30px -16px rgba(0,0,0,.4)"}"><img src="${esc(d.product.image)}" alt="" style="width:100%;height:100%;object-fit:contain;${d.product.cut ? "filter:drop-shadow(0 16px 16px rgba(0,0,0,.3))" : "mix-blend-mode:multiply"}"></div>
        <div style="font:800 ${Math.round(ph * 0.2)}px/1.15 var(--f-inter,Inter),Inter,sans-serif;color:${ink};max-width:${w - ph - 180}px">${esc(d.product.name)}${price ? `<div style="font-size:${Math.round(ph * 0.24)}px;margin-top:8px">${price}</div>` : ""}</div></div>${logo}${ex.cta ? ctaHtml(ex.cta, d, w, h - bandH) : ""}</div>`;
  }
  if (P && d.product.image) {
    const k = P.k || { s: 0.22, m: 0.3, l: 0.4 }[P.size] * w, kh = P.kh || k;
    const tilt = P.corner.endsWith("left") ? -3 : 3;
    const where = P.x !== undefined && P.y !== undefined ? `left:${P.x}px;top:${P.y}px` : at(P.corner, w, h);
    over += d.product.cut
      ? `<div style="position:absolute;${where};width:${k}px;height:${kh}px;z-index:50"><img src="${esc(d.product.image)}" alt="" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 22px 22px rgba(0,0,0,.3))"></div>`
      : `<div style="position:absolute;${where};width:${k}px;height:${k}px;background:#fff;border-radius:${Math.round(k * 0.1)}px;padding:${Math.round(k * 0.05)}px;box-shadow:0 24px 50px -18px rgba(0,0,0,.45);transform:rotate(${tilt}deg);z-index:50"><img src="${esc(d.product.image)}" alt="" style="width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply"></div>`;
  }
  if (ex.logo) {
    const inner = d.brand.logo
      ? `<img src="${esc(d.brand.logo)}" alt="" style="height:72px;max-width:340px;object-fit:contain;display:block;filter:drop-shadow(0 1px 3px rgba(0,0,0,.25))">`
      : `<span style="font:800 40px/1 var(--f-inter,Inter),Inter,sans-serif;color:${isLight(d.brand.primary) ? "#141414" : d.brand.primary}">${esc(d.brand.name)}</span>`;
    over += `<div style="position:absolute;${at(ex.logo.corner, w, h, 44)};z-index:51">${inner}</div>`; // the logo itself, no box behind it
  }
  if (ex.cta) over += ctaHtml(ex.cta, d, w, h);
  return `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${html}${over}</div>`;
}
// The button in the brand's colour (dark ink on a light colour), and the offer on a soft dark chip so it reads on any picture
export function ctaHtml(c: NonNullable<Extras["cta"]>, d: AdData, w: number, h: number): string {
  const y = c.y ?? Math.round(h * 0.2);
  const bg = d.brand.primary || "#111111", ink = isLight(bg) ? "#141414" : "#FFFFFF";
  const btn = `<div style="display:inline-block;background:${bg};color:${ink};font:800 44px/1 var(--f-inter,Inter),Inter,sans-serif;letter-spacing:.01em;padding:26px 64px;border-radius:999px;box-shadow:0 14px 32px -12px rgba(0,0,0,.45)">${esc(c.label)}</div>`;
  const offer = c.offer ? `<div style="margin-top:20px"><span style="display:inline-block;background:rgba(0,0,0,.5);color:#fff;font:700 34px/1.2 var(--f-inter,Inter),Inter,sans-serif;padding:12px 28px;border-radius:14px">${esc(c.offer)}</span></div>` : "";
  return `<div data-cta style="position:absolute;left:0;right:0;top:${y}px;text-align:center;z-index:52">${btn}${offer}</div>`;
}
// What a CTA ask says: the button's words and the offer, in their own words ("SHOP NOW", "25% off", "free shipping")
export function readCta(text: string): Extras["cta"] | undefined {
  const low = text.toLowerCase().replace(/[’']/g, "");
  if (/\b(remove|delete|hide|no|without|dont|do not)\b[^.]{0,20}\b(cta|button|shop now|buy now)\b/.test(low)) return null;
  const btn = /\b(shop now|buy now|order now|grab yours|grab now|get yours|get it now|book now|try now|claim now|shop the drop|add to cart)\b/.exec(low);
  if (!/\b(cta|call to action|button)\b/.test(low) && !btn) return undefined;
  const q = /["“]([^"”]{2,24})["”]/.exec(text);
  const title = (x: string) => x.replace(/\b\p{L}/gu, (m) => m.toUpperCase());
  const label = q ? q[1].trim() : btn ? title(btn[1]) : "Shop Now";
  const bits: string[] = [];
  const pct = /(\d{1,2})\s*%\s*(off|discount)?/.exec(low); if (pct) bits.push(`${pct[1]}% off`);
  const rs = /(?:₹|rs\.?\s*|inr\s*)(\d[\d,]*)\s*(off)?/.exec(low); if (rs && !pct) bits.push(`₹${rs[1]}${rs[2] ? " off" : ""}`);
  if (/\bfree (shipping|delivery)\b/.test(low)) bits.push(`Free ${/delivery/.test(low) ? "delivery" : "shipping"}`);
  if (/\bcod\b|cash on delivery/.test(low)) bits.push("COD available");
  const code = /\bcode\s+([a-z0-9]{3,15})\b/i.exec(text); if (code) bits.push(`Code ${code[1].toUpperCase()}`);
  return { label, offer: bits.length ? bits.join(" · ") : undefined };
}

// Rule-based reading of the common asks, so they work the same every time (even with no AI)
export function readAsk(text: string): { product?: Extras["product"] | "keep"; logo?: Extras["logo"] | "keep"; cut?: boolean; grow?: number } {
  const low = text.toLowerCase().replace(/[’']/g, "");
  const corner = (fallback: Corner): Corner => {
    const top = /\b(top|upar|above|header)\b/.test(low), bottom = /\b(bottom|neeche|below|footer)\b/.test(low);
    const left = /\b(left|baaye|baayein)\b/.test(low), right = /\b(right|daaye|daayein)\b/.test(low);
    const v = top ? "top" : bottom ? "bottom" : fallback.split("-")[0];
    const hz = left ? "left" : right ? "right" : fallback.split("-")[1];
    return `${v}-${hz}` as Corner;
  };
  const out: ReturnType<typeof readAsk> = {};
  // "don't include the white bg", "remove the background", "only the product": cut the product out
  const bgWord = /\b(white|grey|gray|plain)?\s*(bg|background|backdrop|box)\b/;
  if ((/\b(remove|no|without|dont|do not|hata|hatao|cut|transparent|only the)\b/.test(low) && bgWord.test(low)) || /\bcut ?out\b/.test(low)) out.cut = true;
  if (/\b(keep|bring back|original|restore)\b[^.]{0,30}\b(bg|background|photo|image)\b/.test(low)) out.cut = false;
  if (out.cut !== undefined) return out; // a background ask is never a request to add another photo
  // "make the product bigger / smaller" (the one already in the format)
  const bigger = /\b(product|it|photo|image|item)s?\b[^.]{0,24}\b(bigger|larger|big|large|zoom|huge)\b|\b(bigger|larger|enlarge|zoom in on)\b[^.]{0,16}\bproduct/.test(low);
  const smaller = /\b(product|it|photo|image|item)s?\b[^.]{0,24}\b(smaller|small|tiny|less big)\b|\b(smaller|shrink)\b[^.]{0,16}\bproduct/.test(low);
  if ((bigger || smaller) && !/\b(add|include|put|place|show)\b/.test(low)) { out.grow = bigger ? 1.3 : 1 / 1.3; return out; }
  const neg = (w: string) => new RegExp(`\\b(remove|hide|without|no|delete|dont|do not|not)\\b[^.]{0,20}\\b${w}`).test(low);
  const prod = /\b(product|item|bottle|jar|pack)\s*(photo|image|pic|picture|shot|img)\b|\b(show|add|include|put|place)\b[^.]{0,16}\b(product|my product)\b|\bproduct (in|inside|on) (it|the ad)\b/.test(low);
  const noProd = neg("product (photo|image|pic)") || /\b(remove|delete|hide)\b[^.]{0,20}\b(extra|second|other) (product|photo)/.test(low);
  if (noProd) out.product = null;
  else if (prod) out.product = { corner: corner("bottom-right"), pinned: /\b(top|bottom|left|right|upar|neeche)\b/.test(low), size: /\b(big|bigger|large|larger|huge)\b/.test(low) ? "l" : /\b(small|smaller|tiny)\b/.test(low) ? "s" : "m" };
  const noLogo = neg("logo");
  if (noLogo) out.logo = null;
  else if (/\blogo\b/.test(low)) out.logo = { corner: corner("top-left") };
  return out;
}
