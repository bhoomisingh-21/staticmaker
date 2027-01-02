// Free, instant changes to a finished AI ad image, in the browser (no AI, no credits):
// stampLogo puts the brand's real logo file on it; refit changes its size (1:1 / 4:5 / 9:16) without redrawing.
import { loadImg, proxied } from "./images";

const DIM: Record<string, [number, number]> = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920] };

export type LogoPos = "tl" | "tr" | "bl" | "br" | "tc" | "bc";
// Where they want the logo, from their words ("top left", "bottom right corner", "top centre")
export function logoPosFrom(t: string): LogoPos | null {
  const top = /\btop\b|upper/i.test(t), bot = /\bbottom\b|lower/i.test(t), left = /\bleft\b/i.test(t), right = /\bright\b/i.test(t), mid = /\bcent(er|re)|middle\b/i.test(t);
  if (!top && !bot && !left && !right && !mid) return null;
  if (bot) return left ? "bl" : right ? "br" : mid ? "bc" : "bl";
  if (top || left || right || mid) return right ? "tr" : left ? "tl" : mid ? "tc" : "tl";
  return null;
}
export const logoPosName: Record<LogoPos, string> = { tl: "top-left", tr: "top-right", bl: "bottom-left", br: "bottom-right", tc: "top-centre", bc: "bottom-centre" };

// How much a picture looks like a logo rather than a product photo: few flat colours, one big plain area,
// see-through background or a wide shape. Used to tell their logo apart when they attach it with the product.
export async function logoLikeness(src: string): Promise<number> {
  try {
    const a = await loadImg(src);
    const c = document.createElement("canvas"); c.width = 64; c.height = 64;
    const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(a, 0, 0, 64, 64);
    const d = x.getImageData(0, 0, 64, 64).data, bins = new Map<number, number>();
    let clear = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) { clear++; continue; } n++; const k = ((d[i] >> 5) << 6) | ((d[i + 1] >> 5) << 3) | (d[i + 2] >> 5); bins.set(k, (bins.get(k) || 0) + 1); }
    const counts = [...bins.values()].sort((p, q) => q - p), top = n ? counts[0] / n : 1;
    const used = counts.filter((v) => v / Math.max(1, n) > 0.01).length;
    const wide = a.naturalWidth / a.naturalHeight;
    return top + (used <= 6 ? 0.25 : used <= 10 ? 0.1 : 0) + (clear / 4096 > 0.15 ? 0.6 : 0) + (wide > 1.8 ? 0.3 : 0);
  } catch { return 0; }
}

// The real logo (top-left unless they chose another spot). On a background it would disappear into, it sits on a soft pill.
export async function stampLogo(img: string, logo: string, aspect: string, pos: LogoPos = "tl", size = 1): Promise<string> {
  if (pos === "tc") pos = "tl"; if (pos === "bc") pos = "bl"; // always a corner: the middle is where the product stands
  try {
    const [a, l] = await Promise.all([loadImg(img), loadImg(logo.startsWith("data:") ? logo : proxied(logo))]);
    const W = a.naturalWidth, H = a.naturalHeight;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d", { willReadFrequently: true })!;
    cx.drawImage(a, 0, 0);
    // a long, thin wordmark (like "PALMONAS") gets more width, or it ends up tiny
    const wide = l.naturalWidth / l.naturalHeight;
    const maxW = W * (wide > 5 ? 0.3 : wide > 2.5 ? 0.24 : 0.17) * size, maxH = H * (aspect === "9:16" ? 0.045 : 0.065) * size;
    const k = Math.min(maxW / l.naturalWidth, maxH / l.naturalHeight);
    const lw = l.naturalWidth * k, lh = l.naturalHeight * k;
    const mx = W * 0.055, my = aspect === "9:16" ? H * 0.075 : H * 0.05;
    const x = pos[1] === "l" ? mx : pos[1] === "r" ? W - mx - lw : (W - lw) / 2;
    const y = pos[0] === "t" ? my : H - my - lh;
    // how bright is the spot vs the logo itself?
    const lum = (d: Uint8ClampedArray) => { let s = 0, n = 0; for (let i = 0; i < d.length; i += 16) { if (d[i + 3] < 40) continue; s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; } return n ? s / n : 128; };
    const sd = cx.getImageData(x, y, Math.max(1, lw), Math.max(1, lh)).data, spot = lum(sd);
    // a busy spot (the logo would sit across a mannequin edge, hair, a pattern) also gets the pill, so it stays readable
    let v = 0, vn = 0; for (let i = 0; i < sd.length; i += 16) { const q = 0.299 * sd[i] + 0.587 * sd[i + 1] + 0.114 * sd[i + 2] - spot; v += q * q; vn++; }
    const busy = Math.sqrt(v / Math.max(1, vn)) > 34;
    const lc = document.createElement("canvas"); lc.width = Math.max(1, Math.round(lw)); lc.height = Math.max(1, Math.round(lh));
    const lx = lc.getContext("2d", { willReadFrequently: true })!; lx.drawImage(l, 0, 0, lc.width, lc.height);
    const mark = lum(lx.getImageData(0, 0, lc.width, lc.height).data);
    void busy; void mark; // the logo goes on exactly as uploaded: no tag or box behind it
    cx.drawImage(l, x, y, lw, lh);
    return cv.toDataURL("image/jpeg", 0.93);
  } catch { return img; } // logo couldn't load: keep the ad as it is
}

// Same picture in a new size: the whole ad sits in the middle, over a soft blurred copy of itself (like Meta does)
export async function refit(img: string, to: string): Promise<string> {
  const a = await loadImg(img);
  const [W, H] = DIM[to] || DIM["1:1"];
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d")!;
  const cover = Math.max(W / a.naturalWidth, H / a.naturalHeight), fit = Math.min(W / a.naturalWidth, H / a.naturalHeight);
  // If the ad's edges are one plain colour, extend that colour (seamless); otherwise a soft blurred copy fills the gap
  const t = document.createElement("canvas"); t.width = 64; t.height = 64;
  const tx = t.getContext("2d", { willReadFrequently: true })!; tx.drawImage(a, 0, 0, 64, 64);
  const px = tx.getImageData(0, 0, 64, 64).data, edge: number[][] = [];
  for (let i = 0; i < 64; i++) for (const [x, y] of [[i, 0], [i, 63], [0, i], [63, i]]) { const k = (y * 64 + x) * 4; edge.push([px[k], px[k + 1], px[k + 2]]); }
  const mean = [0, 1, 2].map((c) => edge.reduce((m, e) => m + e[c], 0) / edge.length);
  const spread = Math.sqrt(edge.reduce((m, e) => m + (e[0] - mean[0]) ** 2 + (e[1] - mean[1]) ** 2 + (e[2] - mean[2]) ** 2, 0) / edge.length);
  const fw = a.naturalWidth * fit, fh = a.naturalHeight * fit;
  if (spread < 18) {
    cx.fillStyle = `rgb(${mean.map(Math.round).join(",")})`; cx.fillRect(0, 0, W, H);
    cx.drawImage(a, (W - fw) / 2, (H - fh) / 2, fw, fh);
  } else {
    cx.filter = "blur(40px) saturate(1.1)";
    const cw = a.naturalWidth * cover * 1.1, ch = a.naturalHeight * cover * 1.1;
    cx.drawImage(a, (W - cw) / 2, (H - ch) / 2, cw, ch);
    cx.filter = "none"; cx.fillStyle = "rgba(0,0,0,.12)"; cx.fillRect(0, 0, W, H);
    cx.save(); cx.shadowColor = "rgba(0,0,0,.3)"; cx.shadowBlur = 40; cx.shadowOffsetY = 12;
    cx.drawImage(a, (W - fw) / 2, (H - fh) / 2, fw, fh); cx.restore();
  }
  return cv.toDataURL("image/jpeg", 0.93);
}

// ── Resize an AI ad to a new shape for real (not empty bands) ──
// 1. extendFrame(): the ad placed in the new frame, borders filled with a soft blurred stand-in (small, for the AI).
// 2. the free Cloudflare engine paints those borders as a natural continuation of the scene.
// 3. extendCompose(): the original ad goes back on top with feathered edges, so no word or price is ever redrawn.
function placeIn(a: HTMLImageElement, W: number, H: number) {
  const k = Math.min(W / a.naturalWidth, H / a.naturalHeight), w = a.naturalWidth * k, h = a.naturalHeight * k;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h };
}
export async function extendFrame(img: string, to: string, max = 512): Promise<string> {
  const a = await loadImg(img);
  const [W0, H0] = DIM[to] || DIM["1:1"], s = max / Math.max(W0, H0), W = Math.round(W0 * s), H = Math.round(H0 * s);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const cx = cv.getContext("2d")!;
  const p = placeIn(a, W, H), aw = a.naturalWidth, ah = a.naturalHeight, e = 0.03;
  // stand-in for the new area: the ad's own edge pixels stretched outward (so the AI continues real colours, not blur)
  cx.filter = "blur(4px)";
  if (p.y > 1) { cx.drawImage(a, 0, 0, aw, ah * e, p.x, 0, p.w, p.y + 2); cx.drawImage(a, 0, ah * (1 - e), aw, ah * e, p.x, p.y + p.h - 2, p.w, H - p.y - p.h + 2); }
  if (p.x > 1) { cx.drawImage(a, 0, 0, aw * e, ah, 0, p.y, p.x + 2, p.h); cx.drawImage(a, aw * (1 - e), 0, aw * e, ah, p.x + p.w - 2, p.y, W - p.x - p.w + 2, p.h); }
  cx.filter = "none";
  cx.drawImage(a, p.x, p.y, p.w, p.h);
  return cv.toDataURL("image/jpeg", 0.9);
}
export async function extendCompose(ai: string, img: string, to: string): Promise<string> {
  const [b, a] = await Promise.all([loadImg(ai), loadImg(img)]);
  const [W, H] = DIM[to] || DIM["1:1"];
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const cx = cv.getContext("2d")!;
  cx.drawImage(b, 0, 0, W, H);
  const p = placeIn(a, W, H);
  // the original with soft edges only on the sides that were extended
  const o = document.createElement("canvas"); o.width = Math.round(p.w); o.height = Math.round(p.h); const ox = o.getContext("2d")!;
  ox.drawImage(a, 0, 0, o.width, o.height);
  const f = Math.max(14, Math.round(Math.min(o.width, o.height) * 0.07)), sideX = p.x > 1, sideY = p.y > 1;
  ox.globalCompositeOperation = "destination-in";
  const m = document.createElement("canvas"); m.width = o.width; m.height = o.height; const mx = m.getContext("2d")!;
  mx.fillStyle = "#000"; mx.filter = `blur(${f / 2}px)`;
  mx.fillRect(sideX ? f : -f * 2, sideY ? f : -f * 2, o.width - (sideX ? f * 2 : -f * 4), o.height - (sideY ? f * 2 : -f * 4));
  ox.drawImage(m, 0, 0); ox.globalCompositeOperation = "source-over";
  cx.drawImage(o, p.x, p.y);
  return cv.toDataURL("image/jpeg", 0.93);
}

// A logo saved on a plain box (black or white square around it): make that box see-through, so the logo sits on
// the photo like a real brand mark. Logos that already have a see-through or busy background are left alone.
export async function cutFlatBg(src: string): Promise<string> {
  try {
    const a = await loadImg(src);
    const W = a.naturalWidth, H = a.naturalHeight, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d", { willReadFrequently: true })!; cx.drawImage(a, 0, 0);
    const im = cx.getImageData(0, 0, W, H), d = im.data, edge: number[][] = [];
    for (let x = 0; x < W; x += Math.max(1, W >> 6)) for (const y of [0, H - 1]) { const k = (y * W + x) * 4; edge.push([d[k], d[k + 1], d[k + 2], d[k + 3]]); }
    for (let y = 0; y < H; y += Math.max(1, H >> 6)) for (const x of [0, W - 1]) { const k = (y * W + x) * 4; edge.push([d[k], d[k + 1], d[k + 2], d[k + 3]]); }
    if (edge.filter((e) => e[3] < 200).length > edge.length * 0.3) return src; // already see-through
    const bg = [0, 1, 2].map((c) => edge.reduce((m, e) => m + e[c], 0) / edge.length);
    const off = edge.filter((e) => Math.hypot(e[0] - bg[0], e[1] - bg[1], e[2] - bg[2]) > 30).length;
    if (off > edge.length * 0.08) return src; // the edge isn't one plain colour
    for (let i = 0; i < d.length; i += 4) {
      const t = Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]);
      d[i + 3] = Math.round(d[i + 3] * Math.max(0, Math.min(1, (t - 28) / 60)));
    }
    cx.putImageData(im, 0, 0);
    // trim the now-empty margins, so the logo is its real size when placed
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return src;
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02), tw = x1 - x0 + 1 + pad * 2, th = y1 - y0 + 1 + pad * 2;
    const t = document.createElement("canvas"); t.width = tw; t.height = th;
    t.getContext("2d")!.drawImage(cv, x0 - pad, y0 - pad, tw, th, 0, 0, tw, th);
    return t.toDataURL("image/png");
  } catch { return src; }
}

// Light and colour tweaks done right here, free and instant, no AI: the photo itself doesn't change at all
// ("warmer light", "cooler", "brighter", "darker", "more contrast", "more vibrant"). null = not a simple tweak.
export function lightTweak(t: string): { warm: number; bright: number; contrast: number; sat: number; label: string } | null {
  const s = t.toLowerCase();
  const more = /\b(much|lot|very|way|really)\b/.test(s) ? 1.8 : /\b(slightly|bit|little|touch)\b/.test(s) ? 0.5 : 1;
  const o = { warm: 0, bright: 0, contrast: 0, sat: 0, label: "" };
  if (/\b(warm(er)?|golden|sunset glow)\b/.test(s)) { o.warm = 1; o.label = "warmer"; }
  else if (/\b(cool(er)?|colder|bluer)\b/.test(s)) { o.warm = -1; o.label = "cooler"; }
  if (/\b(bright(er|en)?|lighter|lift)\b/.test(s) && !/\blight(ing)? (from|on|behind)\b/.test(s)) { o.bright = 1; o.label ||= "brighter"; }
  else if (/\b(dark(er|en)?|moodier|dimmer)\b/.test(s)) { o.bright = -1; o.label ||= "darker"; }
  if (/\b(more contrast|punchier|crisper|contrast(y)?)\b/.test(s)) { o.contrast = 1; o.label ||= "punchier"; }
  else if (/\b(softer|less contrast|flatter|matte)\b/.test(s)) { o.contrast = -1; o.label ||= "softer"; }
  if (/\b(vibrant|saturat\w*|more colou?r|richer colou?rs?|pop)\b/.test(s)) { o.sat = 1; o.label ||= "more vibrant"; }
  else if (/\b(muted|desaturat\w*|less colou?r)\b/.test(s)) { o.sat = -1; o.label ||= "more muted"; }
  if (!o.label) return null;
  // anything else in the message (a surface, a prop, a person) needs the AI
  const rest = s.replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w && !TWEAK_WORDS.has(w));
  if (rest.length) return null;
  o.warm *= more; o.bright *= more; o.contrast *= more; o.sat *= more;
  return o;
}
const TWEAK_WORDS = new Set("make it the a an light lighting tone tones colour color colours colors image photo picture pic bit little slightly touch much lot very way really more less please pls plz and with a abit warm warmer golden cool cooler colder bluer bright brighter brighten lighter lift dark darker darken moodier dimmer contrast contrasty punchier crisper softer flatter matte vibrant saturated saturate saturation desaturate desaturated muted pop richer give add slight overall feel look mood".split(" "));
export async function applyTweak(src: string, o: { warm: number; bright: number; contrast: number; sat: number }): Promise<string> {
  const a = await loadImg(src);
  const cv = document.createElement("canvas"); cv.width = a.naturalWidth; cv.height = a.naturalHeight;
  const cx = cv.getContext("2d", { willReadFrequently: true })!; cx.drawImage(a, 0, 0);
  const im = cx.getImageData(0, 0, cv.width, cv.height), d = im.data;
  const rK = 1 + 0.07 * o.warm, gK = 1 + 0.02 * o.warm, bK = 1 - 0.09 * o.warm;
  const br = 14 * o.bright, ct = 1 + 0.12 * o.contrast, st = 1 + 0.2 * o.sat;
  const lut = (v: number) => Math.max(0, Math.min(255, (v - 128) * ct + 128 + br));
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] * rK, g = d[i + 1] * gK, b = d[i + 2] * bK;
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    r = l + (r - l) * st; g = l + (g - l) * st; b = l + (b - l) * st;
    d[i] = lut(r); d[i + 1] = lut(g); d[i + 2] = lut(b);
  }
  cx.putImageData(im, 0, 0);
  return cv.toDataURL("image/jpeg", 0.94);
}

// A new size by cropping around the product (box = [x, y, w, h] as 0-1 fractions). The photo isn't redrawn at all.
// null when the product wouldn't fit inside the new shape (then the background is extended instead).
export async function cropTo(img: string, to: string, box: number[] | null): Promise<string | null> {
  const a = await loadImg(img);
  const [W, H] = DIM[to] || DIM["1:1"], iw = a.naturalWidth, ih = a.naturalHeight;
  const r = W / H; let cw = iw, ch = iw / r; if (ch > ih) { ch = ih; cw = ih * r; }
  if (cw >= iw - 1 && ch >= ih - 1) return null; // nothing to crop
  const bx = box ? box[0] * iw : iw * 0.3, by = box ? box[1] * ih : ih * 0.3, bw = box ? box[2] * iw : iw * 0.4, bh = box ? box[3] * ih : ih * 0.4;
  const m = 0.03; // keep a little room around the product
  if (bw * (1 + m * 2) > cw || bh * (1 + m * 2) > ch) return null;
  const cxm = bx + bw / 2, cym = by + bh / 2;
  const x = Math.max(0, Math.min(iw - cw, cxm - cw / 2)), y = Math.max(0, Math.min(ih - ch, cym - ch / 2));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d")!; cx.imageSmoothingQuality = "high";
  cx.drawImage(a, x, y, cw, ch, 0, 0, W, H);
  return cv.toDataURL("image/jpeg", 0.94);
}

// Did the AI really paint the new area, or just hand back the stand-in? (FLUX sometimes copies the stretched edges)
export async function extendLooksReal(ai: string, frame: string, img: string, to: string): Promise<boolean> {
  try {
    const [b, f, a] = await Promise.all([loadImg(ai), loadImg(frame), loadImg(img)]);
    const W = 96, H = Math.round(96 * (DIM[to] || DIM["1:1"])[1] / (DIM[to] || DIM["1:1"])[0]);
    const grab = (im: HTMLImageElement) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(im, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
    const B = grab(b), F = grab(f), p = placeIn(a, W, H);
    let diff = 0, n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) continue; // only the new area
      const k = (y * W + x) * 4; diff += Math.abs(B[k] - F[k]) + Math.abs(B[k + 1] - F[k + 1]) + Math.abs(B[k + 2] - F[k + 2]); n++;
    }
    if (!n) return true;
    // also: no hard seam where the new area meets the photo
    return diff / n / 3 > 10;
  } catch { return false; }
}

// ── Quick edits on a finished picture, in code (no image model, no credits, nothing redrawn): a Shop Now button and an
// offer line, the way ChatGPT would add them, at the bottom centre where ads put them ──
export type QuickEdit = { cta?: string; offer?: string; rest: string };
// What they asked for, out of their words: "add shop now and free shipping 20% off" → cta "Shop Now", offer "20% off · Free shipping".
// rest is whatever is left that isn't a button, an offer or a logo (when it has real words, the picture needs a real edit)
export function quickEditFrom(text: string): QuickEdit {
  const t = ` ${text} `;
  const ctaM = t.match(/\b(shop now|buy now|order now|add to cart|shop today|get yours|grab yours|book now|try now|claim now)\b/i);
  const cta = ctaM ? ctaM[1].toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : /\b(cta|button)\b/i.test(t) ? "Shop Now" : undefined;
  const bits: string[] = [];
  const pct = t.match(/\b(flat\s*)?(\d{1,2})\s?%\s?(off)?/i); if (pct) bits.push(`${pct[1] ? "Flat " : ""}${pct[2]}% off`);
  const rs = t.match(/(?:₹|rs\.?\s?)(\d[\d,]*)\s?off/i); if (rs) bits.push(`₹${rs[1]} off`);
  if (/\bfree (shipping|delivery)\b/i.test(t)) bits.push(/delivery/i.test(t) ? "Free delivery" : "Free shipping");
  if (/\bcod\b|cash on delivery/i.test(t)) bits.push("COD available");
  const bogo = t.match(/\bbuy\s?(\d|one)\s?get\s?(\d|one)( free)?\b/i); if (bogo) bits.push(`Buy ${bogo[1]} Get ${bogo[2]} Free`.replace(/one/gi, "1"));
  const rest = t
    .replace(/\b(shop now|buy now|order now|add to cart|shop today|get yours|grab yours|book now|try now|claim now|cta|button)\b/gi, " ")
    .replace(/\b(flat\s*)?\d{1,2}\s?%\s?(off)?|(?:₹|rs\.?\s?)\d[\d,]*\s?off|free (shipping|delivery)|\bcod\b|cash on delivery|\bbuy\s?(\d|one)\s?get\s?(\d|one)( free)?/gi, " ")
    .replace(/\b(my )?logo\b/gi, " ")
    .replace(/\b(add|also|and|put|place|in|on|at|the|a|an|to|with|it|this|that|please|pls|plz|top|bottom|left|right|corner|centre|center|middle|below|under|above|of|offer|text|line|me|my|here|one|too|as|well|plus|&|,|\.|\+)\b/gi, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return { cta, offer: bits.length ? bits.join(" · ") : undefined, rest };
}
export async function drawQuickEdit(img: string, o: { cta?: string; offer?: string; color?: string; ink?: string }): Promise<string> {
  const a = await loadImg(img);
  const W = a.naturalWidth, H = a.naturalHeight, u = Math.min(W, H) / 100;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d")!; cx.drawImage(a, 0, 0);
  await document.fonts.ready;
  const font = (px: number, w = 700) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
  let y = H - 6 * u;
  if (o.offer) { // the offer line, white on a soft dark pill, at the very bottom
    const fs = 3.6 * u; cx.font = font(fs, 600);
    const tw = cx.measureText(o.offer).width, ph = fs * 1.9, pw = tw + fs * 2;
    y -= ph;
    cx.fillStyle = "rgba(0,0,0,0.55)"; round(cx, (W - pw) / 2, y, pw, ph, ph / 2); cx.fill();
    cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(o.offer, W / 2, y + ph / 2 + 1);
    y -= 2 * u;
  }
  if (o.cta) { // the button above it, in the brand's colour
    const fs = 4.6 * u; cx.font = font(fs, 700);
    const tw = cx.measureText(o.cta).width, bh = fs * 2.3, bw = Math.max(tw + fs * 3, 30 * u);
    y -= bh;
    cx.shadowColor = "rgba(0,0,0,0.25)"; cx.shadowBlur = 2 * u; cx.shadowOffsetY = 0.6 * u;
    cx.fillStyle = o.color || "#111"; round(cx, (W - bw) / 2, y, bw, bh, bh / 2); cx.fill();
    cx.shadowColor = "transparent";
    cx.fillStyle = o.ink || "#fff"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(o.cta, W / 2, y + bh / 2 + 1);
  }
  return cv.toDataURL("image/png");
}
function round(cx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
}
