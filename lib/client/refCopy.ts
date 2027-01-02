// Browser-only. "Copy this ad's layout": the reference ad is read once by a free vision model (/api/refread), then
// the new ad is put together here, in code: the picture (a new FLUX photo in the same style, or the reference's flat
// colour), THEIR exact product, and every line of words in the same place, font style, weight and colour, with the
// word set apart in its own style. Spelling and prices are always exactly right, and nothing is redrawn twice.
import { loadImg } from "./images";
import { objectGrid } from "./segment";
import { cutProduct } from "./segment";

export type RefLine = { text: string; mine: string; box: number[]; font: string; weight: number; color: string; align: string; size: number; upper?: boolean; hl?: string; hlColor?: string; hlFont?: string; bg?: string };
export type RefSpec = { size: "1:1" | "4:5" | "9:16"; photo: boolean; scene: string; bg: string; product: number[]; lines: RefLine[]; mood: string };
export const REF_DIMS: Record<string, [number, number]> = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920] };

// The font each style is drawn in: the same families the templates use (app/fonts.ts), read from their CSS variables
const VAR: Record<string, [string, string]> = { // [css variable, fallback]
  sans: ["--f-inter", "Inter, Arial, sans-serif"], "bold-sans": ["--f-inter", "Inter, Arial, sans-serif"], condensed: ["--f-archivo", "'Arial Narrow', Arial, sans-serif"],
  serif: ["--f-playfair", "Georgia, serif"], "serif-italic": ["--f-serif", "Georgia, serif"], script: ["--f-script", "cursive"], hand: ["--f-caveat", "cursive"], marker: ["--f-marker", "cursive"], mono: ["--f-courier", "monospace"],
};
function family(el: Element | null, style: string): string {
  const [v, fb] = VAR[style] || VAR.sans;
  const f = el ? getComputedStyle(el).getPropertyValue(v).trim() : "";
  return f ? `${f}, ${fb}` : fb;
}
const fontCss = (el: Element | null, style: string, weight: number, px: number) =>
  `${style === "serif-italic" ? "italic " : ""}${style === "bold-sans" ? Math.max(weight, 800) : weight} ${px.toFixed(1)}px ${family(el, style)}`;

const lum = (c: string) => { const v = parseInt((c || "#000000").slice(1), 16); return ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11; };
type Run = { t: string; hl: boolean };
// The words of one line as runs: the highlighted word(s) in their own style
function runsOf(l: RefLine): Run[] {
  const text = l.upper ? l.mine.toUpperCase() : l.mine, hl = l.hl ? (l.upper ? l.hl.toUpperCase() : l.hl) : "";
  const i = hl ? text.toLowerCase().indexOf(hl.toLowerCase()) : -1;
  if (i < 0) return [{ t: text, hl: false }];
  return [{ t: text.slice(0, i), hl: false }, { t: text.slice(i, i + hl.length), hl: true }, { t: text.slice(i + hl.length), hl: false }].filter((r) => r.t);
}

// Words laid into their box: wrapped to its width, shrunk until they fit its height (never cut)
function layLine(cx: CanvasRenderingContext2D, el: Element | null, l: RefLine, W: number, H: number) {
  const [bx, by, bw, bh] = [l.box[0] / 100 * W, l.box[1] / 100 * H, l.box[2] / 100 * W, Math.max(l.box[3], l.size * 1.2 * W / H) / 100 * H];
  const runs = runsOf(l);
  const hlStyle = l.hlFont || l.font;
  let px = l.size / 100 * W * 1.25; // the size read is the letter height; a font's em is about a quarter bigger
  type Word = { t: string; hl: boolean; w: number };
  let lines: Word[][] = [];
  for (let k = 0; k < 14; k++) {
    const words: Word[] = [];
    for (const r of runs) for (const part of r.t.split(/(\s+)/)) { if (!part) continue; cx.font = fontCss(el, r.hl ? hlStyle : l.font, l.weight, px); words.push({ t: part, hl: r.hl, w: cx.measureText(part).width }); }
    lines = [[]]; let lw = 0;
    for (const w of words) {
      if (/^\s+$/.test(w.t)) { if (lines[lines.length - 1].length) { lines[lines.length - 1].push(w); lw += w.w; } continue; }
      if (lw + w.w > bw && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push(w); lw += w.w;
    }
    lines = lines.map((ln) => { while (ln.length && /^\s+$/.test(ln[ln.length - 1].t)) ln.pop(); return ln; }).filter((ln) => ln.length);
    const tooWide = lines.some((ln) => ln.reduce((a, w) => a + w.w, 0) > bw * 1.02);
    if (lines.length * px * 1.18 <= bh * 1.15 && !tooWide) break;
    px *= 0.9;
  }
  const lh = px * 1.18, total = lines.length * lh;
  // words that would vanish into the picture (white on a light wall) switch to the colour that reads, the way a designer would
  if (!l.bg) {
    const sx = Math.max(0, Math.round(bx)), sy = Math.max(0, Math.round(by)), sw = Math.max(1, Math.min(W - sx, Math.round(bw))), sh2 = Math.max(1, Math.min(H - sy, Math.round(bh)));
    const d = cx.getImageData(sx, sy, sw, sh2).data; let sum = 0, n = 0;
    for (let i = 0; i < d.length; i += 64) { sum += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; n++; }
    const bgL = sum / Math.max(1, n), txL = lum(l.color);
    if (Math.abs(bgL - txL) < 60) l = { ...l, color: bgL > 140 ? "#1A1A1A" : "#FFFFFF", hlColor: l.hlColor && Math.abs(bgL - lum(l.hlColor)) < 60 ? (bgL > 140 ? "#8A5A00" : "#F2D74E") : l.hlColor };
  }
  let y = by + Math.max(0, (bh - total) / 2) + lh / 2;
  const photoShadow = (c: string) => { const v = parseInt(c.slice(1), 16), lum = ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11; return lum > 150; };
  for (const ln of lines) {
    const width = ln.reduce((a, w) => a + w.w, 0);
    let x = l.align === "left" ? bx : l.align === "right" ? bx + bw - width : bx + (bw - width) / 2;
    if (l.bg) { cx.fillStyle = l.bg; const p = px * 0.3; cx.beginPath(); cx.roundRect(x - p * 1.4, y - lh / 2 - p * 0.2, width + p * 2.8, lh + p * 0.4, px * 0.2); cx.fill(); }
    for (const w of ln) {
      cx.font = fontCss(el, w.hl ? hlStyle : l.font, l.weight, px);
      const col = w.hl && l.hlColor ? l.hlColor : l.color;
      cx.fillStyle = col; cx.textBaseline = "middle"; cx.textAlign = "left";
      if (!l.bg && photoShadow(col)) { cx.shadowColor = "rgba(0,0,0,0.45)"; cx.shadowBlur = px * 0.3; cx.shadowOffsetY = px * 0.05; } else cx.shadowColor = "transparent";
      cx.fillText(w.t, x, y);
      x += w.w;
    }
    cx.shadowColor = "transparent";
    y += lh;
  }
}

// The finished ad: the picture filling the frame, then every line of words
export async function drawRefAd(spec: RefSpec, picture: string | null, fontsFrom: Element | null): Promise<string> {
  const [W, H] = REF_DIMS[spec.size] || REF_DIMS["4:5"];
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d")!;
  cx.fillStyle = spec.bg; cx.fillRect(0, 0, W, H);
  if (picture) {
    const im = await loadImg(picture), k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    cx.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
  }
  await document.fonts.ready;
  for (const l of spec.lines) layLine(cx, fontsFrom, l, W, H);
  return cv.toDataURL("image/png");
}

// Their exact product on a picture: cut from their own photo and set over the product in the new photo (or into the
// layout's product spot on a flat background), with a soft contact shadow. Used whenever the AI's product drifted
// from theirs, so what is sold is always exactly what is shown.
export async function placeExact(base: string | null, product: string, spec: RefSpec): Promise<string> {
  const [W, H] = REF_DIMS[spec.size] || REF_DIMS["4:5"];
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d")!;
  cx.fillStyle = spec.bg; cx.fillRect(0, 0, W, H);
  let box = spec.product.map((v, i) => v / 100 * (i % 2 ? H : W)) as [number, number, number, number];
  let covering = false; // true: their product goes over the AI's version of it, so it must hide all of it
  if (base) {
    const im = await loadImg(base), k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    const dx = (W - im.naturalWidth * k) / 2, dy = (H - im.naturalHeight * k) / 2;
    cx.drawImage(im, dx, dy, im.naturalWidth * k, im.naturalHeight * k);
    // where the AI put the product in its photo: the biggest object it found
    const g = await objectGrid(base).catch(() => null);
    if (g) {
      let x0 = g.w, y0 = g.h, x1 = -1, y1 = -1;
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.g[y * g.w + x]) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
      if (x1 > x0 && y1 > y0) {
        const s = (im.naturalWidth * k) / g.w, fb: [number, number, number, number] = [dx + x0 * s, dy + y0 * s, (x1 - x0 + 1) * s, (y1 - y0 + 1) * s];
        const ratio = (fb[2] * fb[3]) / (box[2] * box[3]);
        if (ratio > 0.4 && ratio < 2.2 && fb[2] * fb[3] < W * H * 0.55) { box = fb; covering = true; } // a believable product, not the whole scene
      }
    }
  }
  const cut = await cutProduct(product).catch(() => null);
  if (!cut?.product && base) return base; // their photo has no plain background to cut from: keep the AI's photo
  const src = cut?.product || product;
  const p = await loadImg(src);
  // big enough to cover what was there (so no trace of the AI's version shows), standing on the same spot
  const fit = Math.min(box[2] / p.naturalWidth, box[3] / p.naturalHeight), cover = Math.max(box[2] / p.naturalWidth, box[3] / p.naturalHeight);
  const k = Math.min(covering ? Math.min(cover * 1.04, fit * 1.6) : fit, (W * 0.9) / p.naturalWidth, (H * 0.8) / p.naturalHeight);
  let w = p.naturalWidth * k, h = p.naturalHeight * k;
  if (!covering && h < H * 0.42) { const up = Math.min((H * 0.42) / h, (W * 0.8) / w); w *= up; h *= up; } // big enough to be the hero
  const x0 = box[0] + box[2] / 2, yb = box[1] + box[3];
  // never under the words: the product's top stays below any line of words that sits above it
  const above = spec.lines.map((l) => ((l.box[1] + l.box[3]) / 100) * H + H * 0.015).filter((b) => b < yb && b > yb - h);
  if (above.length) { const room = yb - Math.max(...above); if (room > H * 0.12 && room < h) { const f = room / h; w *= f; h *= f; } }
  const x = x0 - w / 2, y = yb - h;
  // the light of the scene around it: their product takes on its brightness and a touch of its colour, so it sits IN
  // the photo rather than on top of it
  const sx = Math.max(0, Math.round(x - w * 0.3)), sy = Math.max(0, Math.round(y)), sw = Math.max(1, Math.min(W - sx, Math.round(w * 1.6))), shh = Math.max(1, Math.min(H - sy, Math.round(h)));
  const d = cx.getImageData(sx, sy, sw, shh).data; let r = 0, g2 = 0, b2 = 0, n = 0;
  for (let i = 0; i < d.length; i += 40) { r += d[i]; g2 += d[i + 1]; b2 += d[i + 2]; n++; }
  r /= n; g2 /= n; b2 /= n; const sceneL = (r * 0.3 + g2 * 0.59 + b2 * 0.11) / 255;
  // a soft contact shadow where it stands, and a wider, fainter one around it
  const cxm = x + w / 2, foot = y + h;
  for (const [rad, a0, flat] of [[w * 0.62, 0.38, 0.12], [w * 0.95, 0.18, 0.22]] as [number, number, number][]) {
    const gr = cx.createRadialGradient(cxm, 0, 0, cxm, 0, rad); gr.addColorStop(0, `rgba(0,0,0,${a0})`); gr.addColorStop(1, "rgba(0,0,0,0)");
    cx.save(); cx.translate(0, foot - h * 0.02); cx.scale(1, flat); cx.fillStyle = gr; cx.beginPath(); cx.arc(cxm, 0, rad, 0, Math.PI * 2); cx.fill(); cx.restore();
  }
  const pc = document.createElement("canvas"); pc.width = Math.max(1, Math.round(w)); pc.height = Math.max(1, Math.round(h));
  const px2 = pc.getContext("2d")!;
  px2.filter = `brightness(${Math.max(0.82, Math.min(1.08, 0.75 + sceneL * 0.5)).toFixed(2)}) saturate(0.96)`;
  px2.drawImage(p, 0, 0, pc.width, pc.height);
  px2.filter = "none"; px2.globalCompositeOperation = "source-atop"; px2.globalAlpha = 0.12; px2.fillStyle = `rgb(${r | 0},${g2 | 0},${b2 | 0})`; px2.fillRect(0, 0, pc.width, pc.height);
  cx.drawImage(pc, x, y, w, h);
  return cv.toDataURL("image/jpeg", 0.92);
}
