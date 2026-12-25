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
