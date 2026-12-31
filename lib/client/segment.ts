// Cuts the product (and a free gift, when the photo shows one) out of any photo, in the browser, free.
// The model is IS-Net (DIS, Apache-2.0), 8-bit, served from this site (public/models/isnet-u8.onnx), and it
// runs on the person's own device with onnxruntime-web (MIT, public/ort). Nothing is uploaded, nothing is paid.
// It handles busy photos too: a designed listing banner gives the idol alone, and the free-gift card gives the gift alone.
import { loadImg } from "./images";

type Ort = {
  env: { wasm: { wasmPaths: string; numThreads: number; proxy: boolean } };
  InferenceSession: { create: (url: string, o: object) => Promise<Sess> };
  Tensor: new (t: string, d: Float32Array, dims: number[]) => unknown;
};
type Sess = { inputNames: string[]; outputNames: string[]; run: (f: Record<string, unknown>) => Promise<Record<string, { data: Float32Array; dims: number[] }>> };

const S = 1024;
let sessP: Promise<Sess> | null = null;
function session(): Promise<Sess> {
  if (!sessP) sessP = new Promise<Ort>((res, rej) => {
    const w = window as unknown as { ort?: Ort };
    if (w.ort) return res(w.ort);
    const sc = document.createElement("script"); sc.src = "/ort/ort.wasm.min.js"; sc.async = true;
    sc.onload = () => (w.ort ? res(w.ort) : rej(new Error("no ort"))); sc.onerror = () => rej(new Error("ort failed to load"));
    document.head.appendChild(sc);
  }).then((ort) => {
    ort.env.wasm.wasmPaths = "/ort/";
    ort.env.wasm.proxy = true; // run the model in a background worker, so the page never freezes while it works
    ort.env.wasm.numThreads = (self as unknown as { crossOriginIsolated?: boolean }).crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
    return ort.InferenceSession.create("/models/isnet-u8.onnx", { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
  }).catch((e) => { sessP = null; throw e; });
  return sessP;
}

// The object mask (0–255) of a canvas, at the canvas's own size
async function maskOf(src: HTMLCanvasElement): Promise<Uint8ClampedArray> {
  const s = await session(), ort = (window as unknown as { ort: Ort }).ort;
  const c = document.createElement("canvas"); c.width = c.height = S;
  const cx = c.getContext("2d", { willReadFrequently: true })!; cx.drawImage(src, 0, 0, S, S);
  const px = cx.getImageData(0, 0, S, S).data, f = new Float32Array(3 * S * S);
  for (let i = 0; i < S * S; i++) { f[i] = px[i * 4] / 255 - 0.5; f[S * S + i] = px[i * 4 + 1] / 255 - 0.5; f[2 * S * S + i] = px[i * 4 + 2] / 255 - 0.5; }
  const out = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", f, [1, 3, S, S]) });
  const o = out[s.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (const v of o) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const m = document.createElement("canvas"); m.width = m.height = S;
  const mx = m.getContext("2d", { willReadFrequently: true })!; const id = mx.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { const a = Math.round(((o[i] - lo) / (hi - lo + 1e-6)) * 255); id.data[i * 4 + 3] = a; }
  mx.putImageData(id, 0, 0);
  const big = document.createElement("canvas"); big.width = src.width; big.height = src.height;
  const bx = big.getContext("2d", { willReadFrequently: true })!; bx.imageSmoothingQuality = "high"; bx.drawImage(m, 0, 0, src.width, src.height);
  const a = bx.getImageData(0, 0, src.width, src.height).data, r = new Uint8ClampedArray(src.width * src.height);
  for (let i = 0; i < r.length; i++) r[i] = a[i * 4 + 3];
  return r;
}

type Box = { x: number; y: number; w: number; h: number; area: number };
// The separate solid pieces of a mask, biggest first (done on a small grid, fast)
function pieces(m: Uint8ClampedArray, W: number, H: number): Box[] {
  const g = 4, gw = Math.ceil(W / g), gh = Math.ceil(H / g), on = new Uint8Array(gw * gh);
  for (let y = 0; y < H; y += g) for (let x = 0; x < W; x += g) if (m[y * W + x] > 128) on[(y / g) * gw + x / g] = 1;
  const lab = new Int32Array(gw * gh).fill(-1), out: Box[] = [], q = new Int32Array(gw * gh);
  for (let s = 0; s < on.length; s++) {
    if (!on[s] || lab[s] >= 0) continue;
    let qh = 0, qt = 0, n = 0, x0 = gw, y0 = gh, x1 = 0, y1 = 0; q[qt++] = s; lab[s] = out.length;
    while (qh < qt) {
      const i = q[qh++], x = i % gw, y = (i / gw) | 0; n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const k of [x > 0 ? i - 1 : -1, x < gw - 1 ? i + 1 : -1, y > 0 ? i - gw : -1, y < gh - 1 ? i + gw : -1]) if (k >= 0 && on[k] && lab[k] < 0) { lab[k] = lab[s]; q[qt++] = k; }
    }
    out.push({ x: x0 * g, y: y0 * g, w: (x1 - x0 + 1) * g, h: (y1 - y0 + 1) * g, area: n * g * g });
  }
  return out.sort((a, b) => b.area - a.area);
}

// Two things joined by a thin bridge (a frame and its free-gift card touching through a "+" badge): split at the
// narrowest column in the middle when it is far thinner than the pieces either side
function splitNeck(m: Uint8ClampedArray, W: number, b: Box): [Box, Box] | null {
  if (b.w < b.h * 1.25) return null;
  const col = new Float32Array(b.w);
  for (let x = 0; x < b.w; x++) { let n = 0; for (let y = 0; y < b.h; y += 2) if (m[(b.y + y) * W + b.x + x] > 128) n++; col[x] = (n * 2) / b.h; }
  let best = -1, bv = 1;
  for (let x = Math.round(b.w * 0.25); x < b.w * 0.75; x++) if (col[x] < bv) { bv = col[x]; best = x; }
  const side = (a: number, z: number) => { let t = 0; for (let x = a; x < z; x++) t += col[x]; return t / Math.max(1, z - a); };
  if (best < 0 || bv > 0.22 || bv > 0.35 * Math.min(side(0, best), side(best, b.w))) return null;
  const count = (x0: number, x1: number) => { let n = 0; for (let y = 0; y < b.h; y += 2) for (let x = x0; x < x1; x += 2) if (m[(b.y + y) * W + b.x + x] > 128) n += 4; return n; };
  const L: Box = { x: b.x, y: b.y, w: best, h: b.h, area: count(0, best) }, R: Box = { x: b.x + best, y: b.y, w: b.w - best, h: b.h, area: count(best, b.w) };
  return L.area >= R.area ? [L, R] : [R, L];
}

// Holes inside the product that the model left out but that are NOT the background showing through
// (a frame's dark pyrite inside, a painting, a screen): filled back in, so the product stays whole.
// A real see-through hole (an idol's eye opening) shows the same colour as the background around, so it stays open.
function fillHoles(img: HTMLCanvasElement, m: Uint8ClampedArray, b: Box) {
  const W = img.width, H = img.height, x0 = Math.max(0, b.x - 2), y0 = Math.max(0, b.y - 2), x1 = Math.min(W - 1, b.x + b.w + 2), y1 = Math.min(H - 1, b.y + b.h + 2);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, px = img.getContext("2d", { willReadFrequently: true })!.getImageData(x0, y0, bw, bh).data;
  const off = (i: number) => m[(y0 + ((i / bw) | 0)) * W + x0 + (i % bw)] <= 128;
  const seen = new Uint8Array(bw * bh), q = new Int32Array(bw * bh);
  let qt = 0, qh = 0, or = 0, og = 0, ob = 0, on = 0;
  for (let x = 0; x < bw; x++) for (const y of [0, bh - 1]) { const i = y * bw + x; if (off(i) && !seen[i]) { seen[i] = 1; q[qt++] = i; } }
  for (let y = 0; y < bh; y++) for (const x of [0, bw - 1]) { const i = y * bw + x; if (off(i) && !seen[i]) { seen[i] = 1; q[qt++] = i; } }
  while (qh < qt) { // the outside: background reached from the box's edges; its colour is read right next to the product
    const i = q[qh++], x = i % bw, y = (i / bw) | 0;
    let edge = false;
    for (const k of [x > 0 ? i - 1 : -1, x < bw - 1 ? i + 1 : -1, y > 0 ? i - bw : -1, y < bh - 1 ? i + bw : -1]) { if (k < 0) continue; if (!off(k)) { edge = true; continue; } if (!seen[k]) { seen[k] = 1; q[qt++] = k; } }
    if (edge) { or += px[i * 4]; og += px[i * 4 + 1]; ob += px[i * 4 + 2]; on++; }
  }
  if (!on) return;
  or /= on; og /= on; ob /= on;
  for (let s0 = 0; s0 < seen.length; s0++) { // every hole left: background-coloured stays open, anything else is product
    if (seen[s0] || !off(s0)) continue;
    qh = 0; qt = 0; q[qt++] = s0; seen[s0] = 2; let r = 0, g = 0, bl = 0;
    while (qh < qt) { const i = q[qh++], x = i % bw, y = (i / bw) | 0; r += px[i * 4]; g += px[i * 4 + 1]; bl += px[i * 4 + 2]; for (const k of [x > 0 ? i - 1 : -1, x < bw - 1 ? i + 1 : -1, y > 0 ? i - bw : -1, y < bh - 1 ? i + bw : -1]) if (k >= 0 && !seen[k] && off(k)) { seen[k] = 2; q[qt++] = k; } }
    const n = qt; if (n < 30) { for (let t = 0; t < n; t++) { const i = q[t]; m[(y0 + ((i / bw) | 0)) * W + x0 + (i % bw)] = 255; } continue; } // pinholes: product
    // background showing through: the same hue as around the product, at most a little shaded
    const hs = r + g + bl + 1, os = or + og + ob + 1;
    const hue = Math.hypot(r / hs - or / os, g / hs - og / os, bl / hs - ob / os), lum = (hs / n) / os;
    const through = hue < 0.07 && lum > 0.5 && lum < 1.6;
    if (!through) for (let t = 0; t < n; t++) { const i = q[t]; m[(y0 + ((i / bw) | 0)) * W + x0 + (i % bw)] = 255; }
    else for (let t = 0; t < n; t++) seen[q[t]] = 1; // a real gap: it stays open like the outside
  }
  // The body is solid: the model is sometimes only half-sure deep inside a big flat area (the dust behind a frame's
  // glass, a dark idol), which would let the new background show through. Everything more than 2 pixels in from the
  // outside or an open gap becomes fully opaque; the soft outline itself is kept.
  let open = Uint8Array.from(seen, (v) => (v === 1 ? 1 : 0));
  for (let r = 0; r < 2; r++) {
    const nx = open.slice();
    for (let i = 0; i < open.length; i++) if (!open[i]) { const x = i % bw, y = (i / bw) | 0; if ((x > 0 && open[i - 1]) || (x < bw - 1 && open[i + 1]) || (y > 0 && open[i - bw]) || (y < bh - 1 && open[i + bw])) nx[i] = 1; }
    open = nx;
  }
  for (let i = 0; i < open.length; i++) if (!open[i]) m[(y0 + ((i / bw) | 0)) * W + x0 + (i % bw)] = 255;
}

// The photo inside box b with the mask as its alpha, trimmed to the object (no empty margins)
function cutTo(img: HTMLCanvasElement, m: Uint8ClampedArray, b: Box): string {
  const W = img.width, src = img.getContext("2d", { willReadFrequently: true })!.getImageData(b.x, b.y, b.w, b.h);
  let x0 = b.w, y0 = b.h, x1 = 0, y1 = 0;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const a = m[(b.y + y) * W + b.x + x], i = (y * b.w + x) * 4;
    src.data[i + 3] = a < 90 ? 0 : a; // faint specks of background (low confidence) are dropped
    if (a > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  // Drop loose specks of background: keep only pieces at least 4% as big as the biggest one
  const on = new Uint8Array(b.w * b.h); for (let i = 0; i < on.length; i++) on[i] = src.data[i * 4 + 3] > 0 ? 1 : 0;
  const lab = new Int32Array(on.length).fill(-1), sizes: number[] = [], q = new Int32Array(on.length);
  for (let s0 = 0; s0 < on.length; s0++) {
    if (!on[s0] || lab[s0] >= 0) continue;
    let qh = 0, qt = 0; q[qt++] = s0; lab[s0] = sizes.length;
    while (qh < qt) { const i = q[qh++], x = i % b.w, y = (i / b.w) | 0; for (const k of [x > 0 ? i - 1 : -1, x < b.w - 1 ? i + 1 : -1, y > 0 ? i - b.w : -1, y < b.h - 1 ? i + b.w : -1]) if (k >= 0 && on[k] && lab[k] < 0) { lab[k] = sizes.length; q[qt++] = k; } }
    sizes.push(qt);
  }
  const top = Math.max(0, ...sizes);
  x0 = b.w; y0 = b.h; x1 = 0; y1 = 0;
  for (let i = 0; i < on.length; i++) {
    if (!on[i]) continue;
    if (sizes[lab[i]] < top * 0.04) { src.data[i * 4 + 3] = 0; continue; }
    const x = i % b.w, y = (i / b.w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const c = document.createElement("canvas"); c.width = b.w; c.height = b.h; c.getContext("2d")!.putImageData(src, 0, 0);
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.01);
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(b.w - 1, x1 + pad); y1 = Math.min(b.h - 1, y1 + pad);
  const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext("2d")!.drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o.toDataURL("image/png");
}
const canvasOf = (img: HTMLImageElement | HTMLCanvasElement, max = 1400) => {
  const w = "naturalWidth" in img ? img.naturalWidth : img.width, h = "naturalHeight" in img ? img.naturalHeight : img.height;
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  c.getContext("2d", { willReadFrequently: true })!.drawImage(img, 0, 0, c.width, c.height); return c;
};
const coverage = (m: Uint8ClampedArray) => { let n = 0; for (const v of m) if (v > 128) n++; return n / m.length; };

export type Cut = { product: string; gift?: string; banner: boolean };
const memo = new Map<string, Promise<Cut | null>>();
export function cutProduct(src: string): Promise<Cut | null> {
  if (!memo.has(src)) memo.set(src, run(src).catch(() => null));
  return memo.get(src)!;
}
async function run(src: string): Promise<Cut | null> {
  const img = canvasOf(await loadImg(src));
  const m = await maskOf(img), W = img.width, H = img.height;
  const ps = pieces(m, W, H).filter((p) => p.area > W * H * 0.01);
  if (!ps.length) return null;
  const split = splitNeck(m, W, ps[0]);
  if (split) ps.splice(0, 1, ...split);
  const main = ps[0];
  fillHoles(img, m, main);
  const product = cutTo(img, m, main);
  // A second solid piece at least a fifth as big: a free gift, an add-on, or a card about it
  const second = ps.find((p, i) => i > 0 && p.area > main.area * 0.2);
  let gift: string | undefined;
  if (second) {
    const crop = document.createElement("canvas"); crop.width = second.w; crop.height = second.h;
    crop.getContext("2d")!.drawImage(img, second.x, second.y, second.w, second.h, 0, 0, second.w, second.h);
    const own = await maskOf(crop);
    if (coverage(own) > 0.7) { // a whole card ("FREE … on all orders"): the gift itself sits in its lower part
      const top = Math.round(second.h * 0.4), low = document.createElement("canvas"); low.width = second.w; low.height = second.h - top;
      low.getContext("2d")!.drawImage(crop, 0, top, low.width, low.height, 0, 0, low.width, low.height);
      const lm = await maskOf(low), lp = pieces(lm, low.width, low.height)[0];
      if (lp && coverage(lm) < 0.7) gift = cutTo(low, lm, lp);
    } else {
      // On a card the words come first ("FREE Pyrite Tortoise") and the gift itself sits under them,
      // so of the solid pieces take the lowest one that is not a speck
      const op = pieces(own, crop.width, crop.height), big = op[0]?.area || 0;
      const low = op.filter((p) => p.area > big * 0.3).sort((a, b) => (b.y + b.h / 2) - (a.y + a.h / 2))[0];
      if (low) gift = cutTo(crop, own, low);
    }
  }
  return { product, gift, banner: ps.length > 1 || coverage(m) < 0.08 };
}

// A logo with its plain background taken off (white box, coloured tile), so it sits on any ad
export async function cleanLogo(src: string): Promise<string | null> {
  const img = canvasOf(await loadImg(src), 900), W = img.width, H = img.height;
  const cx = img.getContext("2d", { willReadFrequently: true })!, id = cx.getImageData(0, 0, W, H), px = id.data;
  let transparent = 0; for (let i = 3; i < px.length; i += 16) if (px[i] < 200) transparent++;
  if (transparent / (px.length / 16) > 0.05) return trimmed(img, px, W, H); // already has no background: only cut off the empty edges
  const edge: number[] = []; for (let x = 0; x < W; x++) edge.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
  const med = (k: number) => edge.map((i) => px[i * 4 + k]).sort((a, b) => a - b)[edge.length >> 1];
  const bg = [med(0), med(1), med(2)];
  const d = (i: number) => Math.hypot(px[i * 4] - bg[0], px[i * 4 + 1] - bg[1], px[i * 4 + 2] - bg[2]);
  if (edge.filter((i) => d(i) < 30).length / edge.length < 0.85) return null; // not a plain background
  for (let i = 0; i < W * H; i++) { const v = d(i); px[i * 4 + 3] = v < 22 ? 0 : v < 60 ? Math.round(((v - 22) / 38) * px[i * 4 + 3]) : px[i * 4 + 3]; }
  cx.putImageData(id, 0, 0);
  return trimmed(img, px, W, H);
}
// the logo cut to its visible part, so it fills its spot on the ad instead of sitting small inside empty edges
function trimmed(img: HTMLCanvasElement, px: Uint8ClampedArray, W: number, H: number): string | null {
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const c = document.createElement("canvas"); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext("2d")!.drawImage(img, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}

// Where the main object is in a picture (for keeping words off it): a small grid, 1 = object, at most 160 px wide
export type ObjGrid = { g: Uint8Array; w: number; h: number };
const gridMemo = new Map<string, Promise<ObjGrid | null>>();
export function objectGrid(src: string): Promise<ObjGrid | null> {
  if (!gridMemo.has(src)) gridMemo.set(src, (async () => {
    const img = canvasOf(await loadImg(src), 640);
    const m = await maskOf(img), W = img.width, H = img.height;
    const gw = Math.min(160, W), k = W / gw, gh = Math.max(1, Math.round(H / k)), g = new Uint8Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      let on = 0, n = 0;
      for (let yy = Math.floor(y * k); yy < Math.min(H, Math.floor((y + 1) * k)); yy += 2) for (let xx = Math.floor(x * k); xx < Math.min(W, Math.floor((x + 1) * k)); xx += 2) { n++; if (m[yy * W + xx] > 70) on++; }
      g[y * gw + x] = n && on / n > 0.35 ? 1 : 0;
    }
    // a small safety margin around the product (glass lids and soft edges read weakly), about 2% of the width
    const d = 3, out = new Uint8Array(g.length);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      if (!g[y * gw + x]) continue;
      for (let yy = Math.max(0, y - d); yy <= Math.min(gh - 1, y + d); yy++) for (let xx = Math.max(0, x - d); xx <= Math.min(gw - 1, x + d); xx++) out[yy * gw + xx] = 1;
    }
    return { g: out, w: gw, h: gh };
  })().catch(() => null));
  return gridMemo.get(src)!;
}
