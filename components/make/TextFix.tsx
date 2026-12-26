"use client";
// Free, instant word change on an AI-drawn ad (no image AI, no credits).
// 1. /api/design/text finds every piece of text on the ad (headline, button, badge…) with its box and colour.
// 2. You tap one and type. Only the old LETTERS are removed (pixels that match the text colour), and the hole is
//    filled from the pixels around them, so a button, sticker or gradient behind the words keeps its shape.
// 3. The new words are drawn in the same colour, size and weight, centred where the old ones were.
// If the words can't be found, you can still drag a box over them yourself.
import { useEffect, useRef, useState } from "react";

export type Swap = { from: string; to: string };
export type Block = { text: string; role: string; box: [number, number, number, number]; lines: number; color: string; align: "left" | "center" | "right"; weight: "black" | "bold" | "regular"; style: "sans" | "serif" | "script"; on: "button" | "plain" | "photo"; angle?: number };
type Font = "bold" | "sans" | "serif" | "hand";

const cssVar = (name: string, fb: string) => {
  try { const v = getComputedStyle(document.querySelector(".cm") || document.body).getPropertyValue(name).trim(); return v ? `${v}, ${fb}` : fb; } catch { return fb; }
};
const FONTS: Record<Font, { label: string; family: () => string; weight: number }> = {
  bold: { label: "Heavy", family: () => cssVar("--f-archivo", '"Arial Black", Arial, sans-serif'), weight: 900 },
  sans: { label: "Clean", family: () => cssVar("--f-inter", "Inter, Arial, sans-serif"), weight: 700 },
  serif: { label: "Serif", family: () => cssVar("--f-serif", "Georgia, serif"), weight: 400 },
  hand: { label: "Handwritten", family: () => cssVar("--f-caveat", "cursive"), weight: 700 },
};
const ROLE: Record<string, string> = { headline: "Headline", sub: "Sub-headline", cta: "Button", badge: "Badge", price: "Price", offer: "Offer", small: "Small print", other: "Text" };
const fontOf = (b: Block): Font => (b.style === "script" ? "hand" : b.style === "serif" ? "serif" : b.weight === "black" ? "bold" : "sans");
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9₹%]+/g, " ").trim();

function load(src: string) { return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lum = (c: number[]) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];

// Fill the holes (mask = 1) from the pixels around them: a "push-pull" pyramid, smooth on flat colours and gradients
function fillHoles(px: Uint8ClampedArray, w: number, h: number, mask: Uint8Array) {
  type L = { w: number; h: number; c: Float32Array; a: Float32Array };
  const lv: L[] = [];
  const c0 = new Float32Array(w * h * 3), a0 = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { a0[i] = mask[i] ? 0 : 1; c0[i * 3] = px[i * 4]; c0[i * 3 + 1] = px[i * 4 + 1]; c0[i * 3 + 2] = px[i * 4 + 2]; }
  lv.push({ w, h, c: c0, a: a0 });
  while (lv[lv.length - 1].w > 1 || lv[lv.length - 1].h > 1) {
    const p = lv[lv.length - 1], W = Math.ceil(p.w / 2), H = Math.ceil(p.h / 2);
    const c = new Float32Array(W * H * 3), a = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, r = 0, g = 0, b = 0;
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
        const xx = x * 2 + dx, yy = y * 2 + dy; if (xx >= p.w || yy >= p.h) continue;
        const k = yy * p.w + xx, wt = p.a[k]; s += wt; r += p.c[k * 3] * wt; g += p.c[k * 3 + 1] * wt; b += p.c[k * 3 + 2] * wt;
      }
      const k = y * W + x; a[k] = Math.min(1, s);
      if (s > 0) { c[k * 3] = r / s; c[k * 3 + 1] = g / s; c[k * 3 + 2] = b / s; }
    }
    lv.push({ w: W, h: H, c, a });
  }
  for (let l = lv.length - 2; l >= 0; l--) {
    const p = lv[l], q = lv[l + 1];
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const k = y * p.w + x, a = p.a[k]; if (a >= 1) continue;
      const fx = Math.min(q.w - 1, Math.max(0, (x + 0.5) / 2 - 0.5)), fy = Math.min(q.h - 1, Math.max(0, (y + 0.5) / 2 - 0.5));
      const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(q.w - 1, x0 + 1), y1 = Math.min(q.h - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
      for (let ch = 0; ch < 3; ch++) {
        const v = (q.c[(y0 * q.w + x0) * 3 + ch] * (1 - tx) + q.c[(y0 * q.w + x1) * 3 + ch] * tx) * (1 - ty) + (q.c[(y1 * q.w + x0) * 3 + ch] * (1 - tx) + q.c[(y1 * q.w + x1) * 3 + ch] * tx) * ty;
        p.c[k * 3 + ch] = p.c[k * 3 + ch] * a + v * (1 - a);
      }
      p.a[k] = 1;
    }
  }
  for (let i = 0; i < w * h; i++) if (mask[i]) { px[i * 4] = c0[i * 3]; px[i * 4 + 1] = c0[i * 3 + 1]; px[i * 4 + 2] = c0[i * 3 + 2]; }
}

function wrap(cx: CanvasRenderingContext2D, words: string[], room: number) {
  const out: string[] = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (cx.measureText(t).width <= room || !cur) cur = t; else { out.push(cur); cur = w; } }
  if (cur) out.push(cur);
  return out;
}

// The old letters, measured from their pixels in the text's own (un-tilted) frame: each line's centre, height, left and right
type Meas = { lines: { c: number; h: number; l: number; r: number }[]; dens: number };
function measureInk(m: Uint8Array, rw: number, rh: number, ox: number, oy: number, cxo: number, cyo: number, ang: number, want: number, lineH: number, box: number[], isBg: (k: number) => boolean, full: Uint8Array): Meas | null {
  // keep only letter-sized pieces: drop anything touching the edge of the area or taller than a line (a white wall, fur, a ring)
  const lab = new Int32Array(rw * rh), keep = new Uint8Array(rw * rh), lineMax = lineH * 1.6;
  let id = 0;
  for (let st = 0; st < rw * rh; st++) {
    if (!m[st] || lab[st]) continue;
    id++; const q = [st], comp: number[] = []; lab[st] = id;
    let x0 = rw, x1 = 0, y0 = rh, y1 = 0, edge = false;
    while (q.length) {
      const k = q.pop()!, x = k % rw, y = (k / rw) | 0; comp.push(k);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x === 0 || y === 0 || x === rw - 1 || y === rh - 1) edge = true;
      for (const kk of [k - 1, k + 1, k - rw, k + rw]) { if (kk < 0 || kk >= rw * rh || (kk % rw) - x > 1 || x - (kk % rw) > 1) continue; if (m[kk] && !lab[kk]) { lab[kk] = id; q.push(kk); } }
    }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, inB = mx >= box[0] && mx <= box[0] + box[2] && my >= box[1] && my <= box[1] + box[3];
    if (edge || !inB || y1 - y0 >= lineMax || comp.length <= 3) continue;
    // a real letter sits on the background all round; a bit of fur or a light at the edge of the shape doesn't
    let ringN = 0, ringBg = 0;
    for (const k of comp) { const x = k % rw; for (const kk of [x >= 2 ? k - 2 : -1, x < rw - 2 ? k + 2 : -1, k - 2 * rw, k + 2 * rw]) { if (kk < 0 || kk >= rw * rh || lab[kk] === id) continue; ringN++; if (isBg(kk)) ringBg++; } }
    if (ringN && ringBg / ringN < 0.75) continue;
    for (const k of comp) keep[k] = 1;
  }
  const cs = Math.cos(ang), sn = Math.sin(ang), us: number[] = [], vs: number[] = [];
  for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) if (keep[y * rw + x]) {
    const dx = x + ox + 0.5 - cxo, dy = y + oy + 0.5 - cyo;
    us.push(dx * cs + dy * sn); vs.push(-dx * sn + dy * cs);
  }
  const n = us.length; if (n < 30) return null;
  let v0 = Infinity, v1 = -Infinity; for (const v of vs) { if (v < v0) v0 = v; if (v > v1) v1 = v; }
  const R = Math.floor(v1 - v0) + 1, hist = new Array(R).fill(0);
  for (const v of vs) hist[Math.floor(v - v0)]++;
  // rows with ink, grouped into lines by the empty rows between them
  type G = { a: number; b: number; n: number };
  let gs: G[] = [], cur: G | null = null, gap = 0;
  for (let r = 0; r < R; r++) {
    if (hist[r] > 0) { if (cur && gap <= 1) { cur.b = r; cur.n += hist[r]; } else { cur = { a: r, b: r, n: hist[r] }; gs.push(cur); } gap = 0; }
    else gap++;
  }
  gs = gs.filter((g) => g.n > n * 0.04);
  while (gs.length > Math.max(1, want)) { // too many pieces (dots, accents): join the two closest
    let bi = 0, bg = Infinity; for (let i = 0; i < gs.length - 1; i++) { const d = gs[i + 1].a - gs[i].b; if (d < bg) { bg = d; bi = i; } }
    gs.splice(bi, 2, { a: gs[bi].a, b: gs[bi + 1].b, n: gs[bi].n + gs[bi + 1].n });
  }
  if (!gs.length) return null;
  const pct = (a: number[], q: number) => a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * q)))];
  let area = 0;
  const lines = gs.map((g) => {
    const lo = v0 + g.a, hi = v0 + g.b + 1, uu: number[] = [], vv: number[] = [];
    for (let i = 0; i < n; i++) if (vs[i] >= lo && vs[i] < hi) { uu.push(us[i]); vv.push(vs[i]); }
    uu.sort((p, q) => p - q); vv.sort((p, q) => p - q);
    const t = pct(vv, 0.005), bt = pct(vv, 0.995), l = pct(uu, 0.003), r = pct(uu, 0.997);
    area += (bt - t) * (r - l);
    return { c: (t + bt) / 2, h: bt - t, l, r };
  });
  let nf = 0; // the letters' full pixels (soft edges too), for how thick the strokes are
  for (let k = 0; k < rw * rh; k++) if (full[k] && (keep[k] || keep[k - 1] || keep[k + 1] || keep[k - rw] || keep[k + rw])) nf++;
  return { lines, dens: nf / Math.max(1, area) };
}
// How the old text looks in a font at 100px: ink height, width, space width, and how much of its box is ink (stroke weight)
function renderStats(t: string, font: string) {
  const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true })!;
  x.font = font; const mt = x.measureText(t), h = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent;
  const w = mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight; if (h < 5 || w < 5) return null;
  c.width = Math.ceil(w) + 8; c.height = Math.ceil(h) + 8;
  x.font = font; x.textBaseline = "alphabetic"; x.fillStyle = "#000";
  x.fillText(t, 4 + mt.actualBoundingBoxLeft, 4 + mt.actualBoundingBoxAscent);
  const d = x.getImageData(0, 0, c.width, c.height).data; let on = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 127) on++;
  return { h, w, space: x.measureText(" ").width, dens: on / (w * h) };
}

// The two main colours inside a box (k-means, k = 2): returns [colourA, colourB, countA, countB]
function twoColours(px: number[][]): [number[], number[], number, number] | null {
  if (px.length < 20) return null;
  const step = Math.max(1, Math.floor(px.length / 4000)), sm = px.filter((_, i) => i % step === 0);
  const lum2 = (c: number[]) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
  const sorted = [...sm].sort((a, b) => lum2(a) - lum2(b));
  let A = sorted[Math.floor(sorted.length * 0.1)], B = sorted[Math.floor(sorted.length * 0.9)], nA = 0, nB = 0;
  for (let it = 0; it < 8; it++) {
    const sa = [0, 0, 0], sb = [0, 0, 0]; nA = 0; nB = 0;
    for (const c of sm) { if (dist(c, A) <= dist(c, B)) { sa[0] += c[0]; sa[1] += c[1]; sa[2] += c[2]; nA++; } else { sb[0] += c[0]; sb[1] += c[1]; sb[2] += c[2]; nB++; } }
    if (!nA || !nB) return null;
    A = sa.map((v) => v / nA); B = sb.map((v) => v / nB);
  }
  return dist(A, B) > 60 ? [A, B, nA, nB] : null;
}

// New colour for the shape behind the words (a button, price tag or badge). Follows the shape's real outline, keeps
// its shading; if the words sit on a photo or plain background instead, a rounded pill is added behind them.
function recolorBehind(cx: CanvasRenderingContext2D, W: number, H: number, bx: number, by: number, bw: number, bh: number, lineH: number, bg: number[], ink: number[], to: number[]) {
  const padX = Math.round(Math.max(lineH * 2.2, bw * 0.6)), padY = Math.round(Math.max(lineH * 1.2, bh * 0.6));
  const rx = Math.max(0, bx - padX), ry = Math.max(0, by - padY), rw = Math.min(W, bx + bw + padX) - rx, rh = Math.min(H, by + bh + padY) - ry;
  const id = cx.getImageData(rx, ry, rw, rh), d = id.data;
  const at = (k: number) => [d[k * 4], d[k * 4 + 1], d[k * 4 + 2]];
  const tol = 46, isInk = (c: number[]) => dist(c, ink) < dist(c, bg) && dist(c, ink) < 90;
  // darker or lighter shades of the shape's own colour (its 3D edge, shadow side) count as the shape too
  const bl0 = lum(bg) || 1, bn = Math.hypot(bg[0], bg[1], bg[2]) || 1;
  const shade = (c: number[]) => { const cn = Math.hypot(c[0], c[1], c[2]) || 1, cos = (c[0] * bg[0] + c[1] * bg[1] + c[2] * bg[2]) / (cn * bn), r = lum(c) / bl0; return cos > 0.985 && r > 0.5 && r < 1.3; };
  const m = new Uint8Array(rw * rh), q: number[] = [];
  // seeds: background-coloured pixels just around the words
  for (let y = Math.max(0, by - ry - 4); y < Math.min(rh, by - ry + bh + 4); y++) for (let x2 = Math.max(0, bx - rx - 4); x2 < Math.min(rw, bx - rx + bw + 4); x2++) { const k = y * rw + x2; if (dist(at(k), bg) < tol) { m[k] = 1; q.push(k); } }
  while (q.length) { const k = q.pop()!, x2 = k % rw, y = (k / rw) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x2 + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= rw || yy >= rh) continue; const kk = yy * rw + xx; if (m[kk]) continue; const c = at(kk); const ink2 = isInk(c) && xx + rx > bx - lineH * .4 && xx + rx < bx + bw + lineH * .4 && yy + ry > by - lineH * .4 && yy + ry < by + bh + lineH * .4; if (dist(c, bg) < tol || ink2 || (!isInk(c) && shade(c))) { m[kk] = ink2 ? 2 : 1; q.push(kk); } } }
  let n = 0; for (let k = 0; k < m.length; k++) if (m[k]) n++;
  const edgeTouch = [0, rw - 1].some((x2) => { for (let y = 0; y < rh; y++) if (m[y * rw + x2]) return true; return false; }) || [0, rh - 1].some((y) => { for (let x2 = 0; x2 < rw; x2++) if (m[y * rw + x2]) return true; return false; });
  if (n < rw * rh * 0.8 && !edgeTouch) {
    const bl = lum(bg) || 1;
    for (let k = 0; k < m.length; k++) {
      if (m[k] !== 1) continue; const c = at(k), r = Math.max(.6, Math.min(1.4, lum(c) / bl));
      d[k * 4] = Math.min(255, to[0] * r); d[k * 4 + 1] = Math.min(255, to[1] * r); d[k * 4 + 2] = Math.min(255, to[2] * r);
    }
    // soften the outline: half-blend pixels that touch the shape
    for (let pass = 0; pass < 2; pass++) {
      const near = new Uint8Array(m.length);
      for (let y = 1; y < rh - 1; y++) for (let x2 = 1; x2 < rw - 1; x2++) { const k = y * rw + x2; if (!m[k] && (m[k - 1] || m[k + 1] || m[k - rw] || m[k + rw] || m[k - rw - 1] || m[k + rw + 1])) near[k] = 1; }
      for (let k = 0; k < m.length; k++) { if (!near[k]) continue; const c = at(k), w = Math.max(0, Math.min(1, 1 - dist(c, bg) / (tol * 3))); if (w <= 0) continue; for (let ch = 0; ch < 3; ch++) d[k * 4 + ch] = d[k * 4 + ch] * (1 - w) + to[ch] * w; m[k] = 3; }
    }
    cx.putImageData(id, rx, ry);
  } else {
    // no shape behind the words: add a pill
    const px = lineH * .55, py = lineH * .28;
    cx.fillStyle = `rgb(${to.join(",")})`; cx.beginPath(); cx.roundRect(bx - px, by - py, bw + px * 2, bh + py * 2, Math.min(lineH * .6, (bh + py * 2) / 2)); cx.fill();
  }
}

export async function swapText(src: string, b: Block, text: string, o: { font?: Font; color?: string; bg?: string; erase?: boolean; scale?: number } = {}) {
  const img = await load(src);
  const W = img.naturalWidth, H = img.naturalHeight;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d", { willReadFrequently: true })!;
  cx.drawImage(img, 0, 0);
  const bx = Math.round(b.box[0] * W), by = Math.round(b.box[1] * H), bw = Math.max(4, Math.round(b.box[2] * W)), bh = Math.max(4, Math.round(b.box[3] * H));
  const lineH = bh / b.lines;
  // tilted text: its tight box is bigger than the words themselves; work out their real width and height
  const ang = ((b.angle || 0) * Math.PI) / 180, ca = Math.abs(Math.cos(ang)), sa = Math.abs(Math.sin(ang)), dd = ca * ca - sa * sa;
  const tw2 = sa > 0.02 && dd > 0.2 ? Math.max(bw * 0.5, Math.min(bw, (bw * ca - bh * sa) / dd)) : bw;
  const th2 = sa > 0.02 && dd > 0.2 ? Math.max(bh * 0.4, Math.min(bh, (bh * ca - bw * sa) / dd)) : bh;
  const lineT = th2 / b.lines;
  const px_ = Math.round(lineH * 0.8) + 6, py_ = Math.round(lineH * 0.35) + 5; // letters often poke out of the box
  const rx = Math.max(0, bx - px_), ry = Math.max(0, by - py_), rw = Math.min(W, bx + bw + px_) - rx, rh = Math.min(H, by + bh + py_) - ry;
  const reg = cx.getImageData(rx, ry, rw, rh), p = reg.data;
  const at = (x: number, y: number) => { const i = (y * rw + x) * 4; return [p[i], p[i + 1], p[i + 2]]; };
  const inBox = (x: number, y: number) => x + rx >= bx && x + rx < bx + bw && y + ry >= by && y + ry < by + bh;
  const med = (cs: number[][]) => [0, 1, 2].map((k) => cs.map((c) => c[k]).sort((m, n) => m - n)[cs.length >> 1] ?? 128);
  // the background just around the letters
  const ring0: number[][] = [];
  for (let y = 0; y < rh; y += 2) for (let x = 0; x < rw; x += 2) if (!inBox(x, y)) ring0.push(at(x, y));
  const hint = b.color ? hex(b.color) : null;
  const ring = hint ? ring0.filter((c) => dist(c, hint) > 60) : ring0;
  const bg = med(ring.length > 8 ? ring : ring0.length ? ring0 : [[128, 128, 128]]);
  // the letters' colour: the one we were told, if it's really there; otherwise what stands out from the background
  const inside: number[][] = [];
  for (let y = 0; y < rh; y += 1) for (let x = 0; x < rw; x += 1) if (inBox(x, y)) inside.push(at(x, y));
  let ink = b.color ? hex(b.color) : null;
  const onShape = b.on === "button" || ["cta", "price", "badge", "offer"].includes(b.role);
  const two = twoColours(inside);
  if (onShape && two) {
    // letters = the colour nearest the one we were told (else the smaller group); the shape = the other one
    const [A, B, nA, nB] = two;
    const letA = ink ? dist(A, ink) <= dist(B, ink) : nA < nB;
    ink = letA ? A : B; bg.splice(0, 3, ...(letA ? B : A));
  } else if (!ink || inside.filter((c) => dist(c, ink!) < 70).length < inside.length * 0.03) {
    const far = inside.filter((c) => dist(c, bg) > 80);
    ink = far.length > inside.length * 0.02 ? med(far) : lum(bg) > 140 ? [20, 20, 20] : [255, 255, 255];
  }
  if (o.bg) {
    recolorBehind(cx, W, H, bx, by, bw, bh, lineH, bg, ink, hex(o.bg));
    // read the region again: the letters now sit on the new colour
    const again = cx.getImageData(rx, ry, rw, rh); p.set(again.data);
    bg.splice(0, 3, ...hex(o.bg));
  }
  let meas: Meas | null = null;
  if (o.erase !== false) {
    // the letter pixels: closer to the ink than to the background; then grown a little to catch the soft edges
    const cut = Math.max(45, dist(ink, bg) * 0.5);
    const isInk = new Uint8Array(rw * rh), m = new Uint8Array(rw * rh), q: number[] = [];
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) { const c = at(x, y), d = dist(c, ink); if (d < cut && d < dist(c, bg)) isInk[y * rw + x] = 1; }
    // start from the letters inside the box, then follow them outward (so ink-coloured things nearby, like a white wall, stay)
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) if (isInk[y * rw + x] && inBox(x, y)) { m[y * rw + x] = 1; q.push(y * rw + x); }
    while (q.length) {
      const k = q.pop()!, x = k % rw, y = (k / rw) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= rw || yy >= rh) continue;
        const kk = yy * rw + xx; if (!isInk[kk] || m[kk]) continue;
        const ox = Math.max(0, bx - (xx + rx), xx + rx - (bx + bw)), oy = Math.max(0, by - (yy + ry), yy + ry - (by + bh));
        if (ox > lineH * 0.6 || oy > lineH * 0.3) continue; // only a little past the box, never into the scene around it
        m[kk] = 1; q.push(kk);
      }
    }
    // measure on the clear letter pixels only (not soft edges or nearby lights that are merely 'closer to the ink')
    const strict = new Uint8Array(rw * rh), sc = dist(ink, bg) * 0.4;
    for (let k = 0; k < rw * rh; k++) if (m[k] && dist([p[k * 4], p[k * 4 + 1], p[k * 4 + 2]], ink) < sc) strict[k] = 1;
    meas = measureInk(strict, rw, rh, rx, ry, bx + bw / 2, by + bh / 2, ang, b.lines, lineH, [bx - rx, by - ry, bw, bh], (k) => { const c = [p[k * 4], p[k * 4 + 1], p[k * 4 + 2]]; return !m[k] && dist(c, bg) < Math.max(40, dist(ink!, bg) * 0.45); }, m);
    const grow = Math.max(2, Math.round(lineH * 0.07));
    const mm = new Uint8Array(rw * rh);
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
      if (!m[y * rw + x]) continue;
      for (let dy = -grow; dy <= grow; dy++) for (let dx = -grow; dx <= grow; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= rw || yy >= rh || dx * dx + dy * dy > grow * grow + 1) continue;
        mm[yy * rw + xx] = 1;
      }
    }
    fillHoles(p, rw, rh, mm);
    cx.putImageData(reg, rx, ry);
  }
  // the new words: same font and size as the old letters (measured from their pixels), same colour and place
  const words = text.trim().split(/\s+/);
  const fill = o.color || `rgb(${ink.map(Math.round).join(",")})`;
  const k = Math.max(0.3, Math.min(3, o.scale || 1));
  const cands: Font[] = o.font ? [o.font] : b.style === "script" ? ["hand"] : b.style === "serif" ? ["serif"] : ["bold", "sans"];
  const old = (b.text || "").replace(/\s+/g, " ").trim();
  if (meas && old) {
    const ml = meas.lines, L = ml.length, ow = old.split(" ");
    // which old words were on which line: try every split, keep the one whose widths match what we measured
    const splits = (n: number, l: number): number[][] => { if (l === 1) return [[n]]; const r: number[][] = []; for (let i = 1; i <= n - l + 1; i++) for (const t of splits(n - i, l - 1)) r.push([i, ...t]); return r; };
    const groups = (ws: string[], cnt: number[]) => { let i = 0; return cnt.map((c) => ws.slice(i, (i += c)).join(" ")); };
    let best: { F: (typeof FONTS)[Font]; wt: number; sizes: number[]; cnt: number[]; score: number } | null = null;
    for (const key of cands) for (const wv of key === "sans" ? [500, 600, 700] : key === "bold" ? [800, 900] : [FONTS[key].weight]) {
      const F = FONTS[key], fnt = `${wv} 100px ${F.family()}`, fntAt = (px: number) => `${wv} ${px.toFixed(1)}px ${F.family()}`;
      const opts = ow.length >= L && ow.length <= 14 ? splits(ow.length, L) : [[ow.length]];
      for (const cnt of opts) {
        const g = groups(ow, cnt), mm = cnt.length === L ? ml : [{ ...ml[0], h: Math.max(...ml.map((l) => l.h)), l: Math.min(...ml.map((l) => l.l)), r: Math.max(...ml.map((l) => l.r)) }];
        let sc = 0, ok = true; const sizes: number[] = [], dens: number[] = [];
        g.forEach((t, i) => { const r = renderStats(t, fnt); if (!r) { ok = false; return; } const sz = (100 * mm[i].h) / r.h; sizes.push(sz); dens.push(renderStats(t, fntAt(sz))?.dens ?? r.dens); sc += Math.abs(Math.log(Math.max(1, mm[i].r - mm[i].l) / Math.max(1, (r.w * sz) / 100))); });
        if (!ok) continue;
        const dn = dens.reduce((a, b) => a + b, 0) / dens.length;
        sc = sc / g.length + 1.5 * Math.abs(Math.log(Math.max(0.01, meas.dens) / Math.max(0.01, dn)));
        if (!best || sc < best.score) best = { F, wt: wv, sizes, cnt, score: sc };
      }
    }
    if (best) {
      const fam = best.F.family(), wt = best.wt;
      const mm = best.cnt.length === L ? ml : [{ c: (ml[0].c + ml[L - 1].c) / 2, h: 0, l: Math.min(...ml.map((l) => l.l)), r: Math.max(...ml.map((l) => l.r)) }];
      const left = Math.min(...ml.map((l) => l.l)), right = Math.max(...ml.map((l) => l.r));
      const room = Math.max(right - left, tw2) * (onShape ? (b.role === "badge" ? 0.98 : 1.04) : 1.15) * Math.max(1, k);
      const ux = b.align === "left" ? left : b.align === "right" ? right : (left + right) / 2;
      const sorted = [...best.sizes].sort((a, c) => a - c), med = sorted[sorted.length >> 1];
      const mixed = best.sizes.length > 1 && sorted[sorted.length - 1] / sorted[0] > 1.15;
      let out: { t: string; sz: number; c: number }[] = [];
      if (mixed && words.length === ow.length) {
        // lines in different sizes (like "Last / 500 / pieces"): same words per line, each at its own size
        groups(words, best.cnt).forEach((t, i) => {
          let sz = best!.sizes[i] * k; cx.font = `${wt} ${sz}px ${fam}`;
          const w = cx.measureText(t).width; if (w > room) sz *= room / w;
          out.push({ t, sz, c: mm[i].c });
        });
      } else {
        // one size for all, kept as measured; only shrunk if the new words can't fit the space
        const base = med * k; let lines: string[] = [], sz = base;
        for (; sz > base * 0.4; sz *= 0.96) {
          cx.font = `${wt} ${sz}px ${fam}`; lines = wrap(cx, words, room);
          const maxL = Math.max(L, b.lines) + (!onShape && sz < base * 0.85 ? 1 : 0);
          if (lines.length <= maxL && lines.every((l) => cx.measureText(l).width <= room)) break;
        }
        const pitch = L > 1 ? (ml[L - 1].c - ml[0].c) / (L - 1) : sz * 1.12;
        const step = Math.max(pitch * (sz / med), sz * 0.95), mid = (ml[0].c + ml[L - 1].c) / 2;
        out = lines.map((t, i) => ({ t, sz, c: lines.length === L && sz === base ? ml[i].c : mid + (i - (lines.length - 1) / 2) * step }));
      }
      cx.fillStyle = fill; cx.textBaseline = "alphabetic";
      cx.textAlign = b.align === "left" ? "left" : b.align === "right" ? "right" : "center";
      cx.save(); cx.translate(bx + bw / 2, by + bh / 2); if (ang) cx.rotate(ang);
      for (const l of out) {
        cx.font = `${wt} ${l.sz}px ${fam}`;
        const mt = cx.measureText(l.t);
        cx.fillText(l.t, ux, l.c - (mt.actualBoundingBoxDescent - mt.actualBoundingBoxAscent) / 2);
      }
      cx.restore();
      return cv.toDataURL("image/png");
    }
  }
  // fallback (letters couldn't be measured): size from the box
  const f = FONTS[o.font || fontOf(b)], fam = f.family();
  let size = lineT * 1.2;
  if (b.text) {
    cx.font = `${f.weight} 100px ${fam}`;
    const total = cx.measureText(b.text.replace(/\s+/g, " ")).width || 100;
    size = Math.min(lineT * (onShape ? 1.2 : 1.45), Math.max(lineT * 0.75, (tw2 * b.lines * (onShape ? 0.9 : 0.97) / total) * 100));
  }
  size *= k;
  const room = tw2 * (onShape ? (b.role === "badge" ? 0.95 : 1.06) : 1.2) * Math.max(1, k);
  let lines: string[] = [], s = size;
  for (; s > size * (onShape ? 0.4 : 0.5); s *= 0.95) {
    cx.font = `${f.weight} ${s}px ${fam}`; lines = wrap(cx, words, room);
    if (lines.length <= b.lines + (!onShape && s < size * 0.8 ? 1 : 0) && lines.every((l) => cx.measureText(l).width <= room)) break;
  }
  cx.font = `${f.weight} ${s}px ${fam}`;
  cx.fillStyle = fill; cx.textBaseline = "middle";
  cx.textAlign = b.align;
  const lh = onShape ? s * 1.02 : lines.length === b.lines ? Math.max(lineT, s * 1.02) : s * 1.08;
  cx.save(); cx.translate(bx + bw / 2, by + bh / 2); if (ang) cx.rotate(ang);
  const top0 = -((lines.length - 1) * lh) / 2 + s * 0.04;
  const tx = b.align === "left" ? -tw2 / 2 : b.align === "right" ? tw2 / 2 : 0;
  lines.forEach((l, i) => cx.fillText(l, tx, top0 + i * lh));
  cx.restore();
  return cv.toDataURL("image/png");
}
// "change Buy Now to Sale Live Now" → the block that says Buy Now
export function findBlock(blocks: Block[], from: string) {
  const f = norm(from); if (!f) return -1;
  let best = -1, score = 0;
  blocks.forEach((b, i) => {
    const t = norm(b.text);
    const s = t === f ? 3 : t.includes(f) || f.includes(t) ? 2 : (() => { const a = new Set(f.split(" ")); return t.split(" ").filter((w) => a.has(w)).length / Math.max(a.size, 1); })();
    if (s > score) { score = s; best = i; }
  });
  return score >= 0.5 ? best : -1;
}

async function shrinkTo(src: string, max: number) {
  const i = await load(src); const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight));
  const c = document.createElement("canvas"); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
  c.getContext("2d")!.drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.9);
}

export default function TextFix({ img, swaps = [], onApply, onCancel }: { img: string; swaps?: Swap[]; onApply: (img: string, text: string) => void; onCancel: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState(img);           // committed changes
  const [preview, setPreview] = useState("");    // the selected text with the edit applied, before "Apply"
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [state, setState] = useState<"reading" | "ready" | "manual">("reading");
  const [sel, setSel] = useState(-1);
  const [text, setText] = useState("");
  const [font, setFont] = useState<Font | "">("");
  const [color, setColor] = useState("");
  const [bgc, setBgc] = useState("");
  const [scale, setScale] = useState(100);
  const [busy, setBusy] = useState(false);
  const [box, setBox] = useState<[number, number, number, number] | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [changed, setChanged] = useState<string[]>([]);
  const finish = () => { if (changed.length) onApply(src, changed.join("”, “")); else onCancel(); };

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const r = await fetch("/api/design/text", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: await shrinkTo(img, 1280) }) });
        const j = await r.json().catch(() => ({}));
        if (off) return;
        if (!r.ok || !j.blocks?.length) { setState("manual"); return; }
        let list: Block[] = j.blocks, cur = img;
        const left: Swap[] = [], did: string[] = [];
        for (const sw of swaps) {
          const k = findBlock(list, sw.from);
          if (k < 0 || !sw.to.trim()) { left.push(sw); continue; }
          cur = await swapText(cur, list[k], sw.to);
          list = list.map((b, n) => (n === k ? { ...b, text: sw.to } : b)); did.push(sw.to);
        }
        if (off) return;
        if (did.length && !left.length) { onApply(cur, did.join("”, “")); return; }
        setSrc(cur); setBlocks(list); setChanged(did); setState("ready");
        if (left[0]) setText(left[0].to);
      } catch { if (!off) setState("manual"); }
    })();
    return () => { off = true; };
  }, [img]); // eslint-disable-line react-hooks/exhaustive-deps

  // live preview while editing the selected text
  const cur = blocks && sel >= 0 ? blocks[sel] : null;
  const dirty = !!cur && (text.trim() !== cur.text || !!font || !!color || !!bgc || scale !== 100);
  useEffect(() => {
    if (!cur || !dirty || !text.trim()) { setPreview(""); return; }
    let live = true; const tm = setTimeout(() => { swapText(src, cur, text, { font: font || undefined, color: color || undefined, bg: bgc || undefined, scale: scale / 100 }).then((o) => { if (live) setPreview(o); }); }, 250);
    return () => { live = false; clearTimeout(tm); };
  }, [text, font, color, bgc, scale, sel, src]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k: number) => { setSel(k); setText(blocks![k].text); setFont(""); setColor(""); setBgc(""); setScale(100); setPreview(""); };
  async function apply() {
    if (!text.trim()) return;
    setBusy(true);
    try {
      if (state === "manual") {
        if (!box) return;
        const b: Block = { text: "", role: "other", box, lines: 1, color: "", align: "center", weight: "bold", style: "sans", on: "plain" };
        const out = await swapText(src, b, text, { font: font || "bold", color: color || undefined, bg: bgc || undefined, scale: scale / 100 });
        setSrc(out); setBox(null); setText(""); setChanged((c) => [...c, text]);
      } else if (cur) {
        const out = preview || (await swapText(src, cur, text, { font: font || undefined, color: color || undefined, bg: bgc || undefined, scale: scale / 100 }));
        setSrc(out); setBlocks(blocks!.map((b, n) => (n === sel ? { ...b, text } : b))); setSel(-1); setPreview(""); setChanged((c) => [...c, text]);
      }
    } finally { setBusy(false); }
  }
  const pos = (e: React.PointerEvent) => { const r = stage.current!.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  const manual = state === "manual";
  const shown = preview || src;
  const canBg = manual || (cur && (cur.on === "button" || ["cta", "price", "badge", "offer"].includes(cur.role)));

  return (
    <div className="tf">
      <div className="tf-head"><b>Edit text</b><span>Free · the picture isn't redrawn</span><button type="button" className="tf-x" onClick={onCancel} aria-label="Close">✕</button></div>
      <div className="tf-body">
        <div ref={stage} className={"tf-stage" + (manual ? " drag" : "")}
          onPointerDown={manual ? (e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); const p = pos(e); setDrag(p); setBox([p.x, p.y, 0, 0]); } : undefined}
          onPointerMove={manual ? (e) => { if (!drag) return; const p = pos(e); setBox([Math.min(drag.x, p.x), Math.min(drag.y, p.y), Math.abs(p.x - drag.x), Math.abs(p.y - drag.y)]); } : undefined}
          onPointerUp={manual ? () => setDrag(null) : undefined}>
          <img src={shown} alt="Your ad" draggable={false} />
          {state === "reading" && <span className="tf-scan" />}
          {!manual && blocks?.map((b, k) => <button key={k} type="button" className={"tf-hit" + (k === sel ? " on" : "")} aria-label={`Edit ${ROLE[b.role] || "text"}: ${b.text}`} onClick={() => pick(k)}
            style={{ left: `${(b.box[0] - 0.01) * 100}%`, top: `${(b.box[1] - 0.008) * 100}%`, width: `${(b.box[2] + 0.02) * 100}%`, height: `${(b.box[3] + 0.016) * 100}%` }} />)}
          {manual && box && box[2] > 0 && <div className="tf-box" style={{ left: `${box[0] * 100}%`, top: `${box[1] * 100}%`, width: `${box[2] * 100}%`, height: `${box[3] * 100}%` }} />}
        </div>
        <div className="tf-side">
          {state === "reading" && <p className="tf-hint">Finding the text on your ad…</p>}
          {!manual && blocks && <div className="tf-layers" role="listbox" aria-label="Text on the ad">
            {blocks.map((b, k) => <button key={k} type="button" role="option" aria-selected={k === sel} className={k === sel ? "on" : ""} onClick={() => pick(k)}><small>{ROLE[b.role] || "Text"}</small><span>{b.text}</span></button>)}
          </div>}
          {manual && <p className="tf-hint">Drag a box over the words you want to change.</p>}
          {(cur || manual) && <div className="tf-edit">
            <textarea className="tf-in" rows={2} autoFocus value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); apply(); } }} placeholder="New text" aria-label="New text" />
            <div className="tf-props">
              <label className="tf-prop" title="Text colour"><span>Text</span><i style={{ background: color || (cur?.color || "#141414") }} /><input type="color" value={color || cur?.color || "#141414"} onChange={(e) => setColor(e.target.value)} /></label>
              {canBg && <label className="tf-prop" title="Background colour of the button, price or badge"><span>Background</span><i className={bgc ? "" : "none"} style={bgc ? { background: bgc } : undefined} /><input type="color" value={bgc || "#ff5a1f"} onChange={(e) => setBgc(e.target.value)} /></label>}
              <select className="tf-font" value={font} onChange={(e) => setFont(e.target.value as Font | "")} aria-label="Font"><option value="">Same font</option>{(Object.keys(FONTS) as Font[]).map((k) => <option key={k} value={k}>{FONTS[k].label}</option>)}</select>
              <label className="tf-size" title="Text size (100% = same as the original)"><span>Size</span><input type="range" min={50} max={200} step={5} value={scale} onChange={(e) => setScale(+e.target.value)} /><b>{scale}%</b></label>
              {(color || bgc || font || scale !== 100) && <button type="button" className="tf-reset" onClick={() => { setColor(""); setBgc(""); setFont(""); setScale(100); }}>Reset</button>}
            </div>
            <button type="button" className="tf-apply" disabled={busy || !text.trim() || (manual ? !box || box[2] < 0.01 : !dirty)} onClick={apply}>{busy ? "Applying…" : "Apply"}</button>
          </div>}
          {!cur && !manual && state === "ready" && <p className="tf-hint">Pick a text on the ad or in this list.</p>}
        </div>
      </div>
      <div className="tf-foot">
        {state !== "reading" && <button type="button" className="tf-link" onClick={() => { setState(manual ? (blocks ? "ready" : "manual") : "manual"); setSel(-1); setPreview(""); }}>{manual ? (blocks ? "Back to the list" : "") : "Can't find it? Select it yourself"}</button>}
        <span className="tf-grow" />
        <button type="button" className="tf-ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="tf-done" disabled={!changed.length} onClick={finish}>Save{changed.length ? ` (${changed.length})` : ""}</button>
      </div>
    </div>
  );
}
