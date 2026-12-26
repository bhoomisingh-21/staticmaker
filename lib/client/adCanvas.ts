// Free, instant changes to a finished AI ad image, in the browser (no AI, no credits):
// stampLogo puts the brand's real logo file on it; refit changes its size (1:1 / 4:5 / 9:16) without redrawing.
import { loadImg, proxied } from "./images";

const DIM: Record<string, [number, number]> = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920] };

// The real logo, top-left. On a background it would disappear into, it sits on a soft white pill.
export async function stampLogo(img: string, logo: string, aspect: string): Promise<string> {
  try {
    const [a, l] = await Promise.all([loadImg(img), loadImg(logo.startsWith("data:") ? logo : proxied(logo))]);
    const W = a.naturalWidth, H = a.naturalHeight;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d", { willReadFrequently: true })!;
    cx.drawImage(a, 0, 0);
    const maxW = W * 0.24, maxH = H * (aspect === "9:16" ? 0.045 : 0.07);
    const k = Math.min(maxW / l.naturalWidth, maxH / l.naturalHeight);
    const lw = l.naturalWidth * k, lh = l.naturalHeight * k;
    const x = W * 0.055, y = aspect === "9:16" ? H * 0.075 : H * 0.05;
    // how bright is the spot vs the logo itself?
    const lum = (d: Uint8ClampedArray) => { let s = 0, n = 0; for (let i = 0; i < d.length; i += 16) { if (d[i + 3] < 40) continue; s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; } return n ? s / n : 128; };
    const spot = lum(cx.getImageData(x, y, Math.max(1, lw), Math.max(1, lh)).data);
    const lc = document.createElement("canvas"); lc.width = Math.max(1, Math.round(lw)); lc.height = Math.max(1, Math.round(lh));
    const lx = lc.getContext("2d", { willReadFrequently: true })!; lx.drawImage(l, 0, 0, lc.width, lc.height);
    const mark = lum(lx.getImageData(0, 0, lc.width, lc.height).data);
    if (Math.abs(spot - mark) < 70) { // low contrast: put it on a pill
      const px = lh * 0.45, py = lh * 0.35, r = (lh + py * 2) / 2;
      cx.save(); cx.shadowColor = "rgba(0,0,0,.18)"; cx.shadowBlur = lh * 0.4; cx.shadowOffsetY = lh * 0.08;
      cx.fillStyle = mark > 140 ? "rgba(20,17,16,.88)" : "rgba(255,255,255,.94)";
      cx.beginPath(); cx.roundRect(x - px, y - py, lw + px * 2, lh + py * 2, r); cx.fill(); cx.restore();
    }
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
