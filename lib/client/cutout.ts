// Removes a plain studio background (white, grey, any flat colour) from a product photo, in the browser, no AI.
// How: read the colour around the edges; if the edges are one flat colour, flood-fill it away from the borders,
// soften the edge, drop small leftovers (a watermark, dust) and crop to the products.
// Returns a transparent PNG data URL, or null when the photo isn't on a plain background (a lifestyle shot):
// then the original photo is used as it is.
import { loadImg } from "./images";

const MAX = 1100;
const memo = new Map<string, Promise<string | null>>();

export function cutout(src: string): Promise<string | null> {
  if (!memo.has(src)) memo.set(src, run(src).catch(() => null));
  return memo.get(src)!;
}

async function run(src: string): Promise<string | null> {
  const img = await loadImg(src);
  const sc = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.max(1, Math.round(img.naturalWidth * sc)), H = Math.max(1, Math.round(img.naturalHeight * sc));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d", { willReadFrequently: true })!;
  cx.drawImage(img, 0, 0, W, H);
  const im = cx.getImageData(0, 0, W, H), px = im.data;

  // 1. The background colour: median of the border pixels. Give up if the border isn't flat.
  const border: number[] = [];
  for (let x = 0; x < W; x += 2) border.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y += 2) border.push(y * W, y * W + W - 1);
  const ch = (k: number) => border.map((i) => px[i * 4 + k]).sort((a, b) => a - b)[border.length >> 1];
  const bg = [ch(0), ch(1), ch(2)];
  const dist = (i: number) => { const r = px[i * 4] - bg[0], g = px[i * 4 + 1] - bg[1], b = px[i * 4 + 2] - bg[2]; return Math.sqrt(r * r + g * g + b * b); };
  const flat = border.filter((i) => dist(i) < 34).length / border.length;
  if (flat < 0.8) return null; // busy edges: a lifestyle photo, leave it alone
  if (0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2] < 70) return null; // dark scene: products blend into it, too risky
  const step = (i: number, n: number) => { const r = px[i * 4] - px[n * 4], g = px[i * 4 + 1] - px[n * 4 + 1], b = px[i * 4 + 2] - px[n * 4 + 2]; return Math.sqrt(r * r + g * g + b * b); };

  // 2. Flood fill from every border pixel through colours close to the background (catches soft shadows too)
  const TOL = 40, bgMask = new Uint8Array(W * H), q = new Int32Array(W * H); let qh = 0, qt = 0;
  for (const i of border) if (!bgMask[i] && dist(i) < TOL) { bgMask[i] = 1; q[qt++] = i; }
  while (qh < qt) {
    const i = q[qh++], x = i % W, y = (i / W) | 0;
    const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1];
    // close to the background colour, or a smooth continuation of it (gradients, vignettes, soft shadows)
    for (const n of nb) if (n >= 0 && !bgMask[n] && (dist(n) < TOL || (dist(n) < TOL * 2.6 && step(i, n) < 6))) { bgMask[n] = 1; q[qt++] = n; }
  }

  // 3. Keep only the big pieces (the products), drop small islands like a printed logo or dust
  const label = new Int32Array(W * H).fill(-1), sizes: number[] = [];
  for (let s = 0; s < W * H; s++) {
    if (bgMask[s] || label[s] >= 0) continue;
    const id = sizes.length; let n = 0; qh = 0; qt = 0; q[qt++] = s; label[s] = id;
    while (qh < qt) {
      const i = q[qh++], x = i % W, y = (i / W) | 0; n++;
      const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1];
      for (const m of nb) if (m >= 0 && !bgMask[m] && label[m] < 0) { label[m] = id; q[qt++] = m; }
    }
    sizes.push(n);
  }
  if (!sizes.length) return null;
  const big = Math.max(...sizes);
  if (big < W * H * 0.04) return null;          // nothing solid found
  if (big > W * H * 0.97) return null;          // nothing removed: not a plain background after all
  const keep = sizes.map((n) => n >= big * 0.12);

  // 4. Alpha with a soft edge; crop to what's kept
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < W * H; i++) {
    const on = label[i] >= 0 && keep[label[i]];
    if (!on) { px[i * 4 + 3] = 0; continue; }
    const x = i % W, y = (i / W) | 0;
    const edge = (x > 0 && bgMask[i - 1]) || (x < W - 1 && bgMask[i + 1]) || (y > 0 && bgMask[i - W]) || (y < H - 1 && bgMask[i + W]);
    if (edge) px[i * 4 + 3] = Math.min(255, Math.round(255 * Math.min(1, (dist(i) - TOL * 0.5) / TOL + 0.35)));
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  cx.putImageData(im, 0, 0);
  const m = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
  x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m);
  const out = document.createElement("canvas"); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext("2d")!.drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}
