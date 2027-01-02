// Browser-only. Keeps the logo and words readable on a remixed (or plate) picture: looks at the picture right
// under each block of words and the logo, and where the two are too alike (white logo on white, dark words on
// a dark photo) switches that block to black or white, whichever reads best. Labels with their own box are left alone.
const lum = (r: number, g: number, b: number) => { const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const parse = (c: string): [number, number, number] | null => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m && (m[4] === undefined || +m[4] > 0.05) ? [+m[1], +m[2], +m[3]] : null; };
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });

export async function fixContrast(root: HTMLElement | null): Promise<number> {
  if (!root) return 0;
  const ad = root.querySelector<HTMLElement>(".ms"); if (!ad) return 0;
  if (ad.classList.contains("ms-keep")) return 0; // a designed layout kept as drawn: its own colours are right
  const bgEl = ad.querySelector<HTMLImageElement>(":scope > img"); if (!bgEl) return 0;
  let pic: HTMLImageElement; try { pic = await loadImg(bgEl.src); } catch { return 0; }
  // the picture as it is drawn on the ad (cover, plus any slide or zoom), at a small size
  const o = ad.getBoundingClientRect(), r0 = bgEl.getBoundingClientRect();
  if (!o.width) return 0;
  const S = 240 / o.width, cw = 240, ch = Math.round(o.height * S);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const k = Math.max(r0.width / pic.naturalWidth, r0.height / pic.naturalHeight);
  const dw = pic.naturalWidth * k, dh = pic.naturalHeight * k;
  g.drawImage(pic, (r0.left - o.left + (r0.width - dw) / 2) * S, (r0.top - o.top + (r0.height - dh) / 2) * S, dw * S, dh * S);
  let px: Uint8ClampedArray; try { px = g.getImageData(0, 0, cw, ch).data; } catch { return 0; }
  const under = (b: DOMRect) => {
    const x0 = Math.max(0, Math.floor((b.left - o.left) * S)), y0 = Math.max(0, Math.floor((b.top - o.top) * S));
    const x1 = Math.min(cw, Math.ceil((b.right - o.left) * S)), y1 = Math.min(ch, Math.ceil((b.bottom - o.top) * S));
    let t = 0, n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * cw + x) * 4; t += lum(px[i], px[i + 1], px[i + 2]); n++; }
    return n ? t / n : null;
  };
  let changed = 0;
  // the layout's own boxes (a label, a badge, a bubble): words drawn on one are judged against that box, not the picture
  const boxes = [...ad.querySelectorAll<HTMLElement>('[style*="--l:box"]')].map((el) => {
    const painted = [el, ...el.querySelectorAll<HTMLElement>("*")].map((x) => parse(getComputedStyle(x).backgroundColor)).find(Boolean);
    return painted ? { r: el.getBoundingClientRect(), l: lum(...painted), z: Number(getComputedStyle(el).zIndex) || 0 } : null;
  }).filter((x): x is { r: DOMRect; l: number; z: number } => !!x);
  // words
  for (const e of ad.querySelectorAll<HTMLElement>('[style*="--l:txt"]')) {
    if ([e, ...e.querySelectorAll<HTMLElement>("*")].some((x) => parse(getComputedStyle(x).backgroundColor))) continue; // a label with its own box
    { const b0 = e.getBoundingClientRect(), cx = b0.left + b0.width / 2, cy = b0.top + b0.height / 2, z = Number(getComputedStyle(e).zIndex) || 0;
      if (boxes.some((x) => x.z <= z && cx >= x.r.left && cx <= x.r.right && cy >= x.r.top && cy <= x.r.bottom)) continue; } // sits on one of the layout's boxes: keep its colour
    const inner = (e.firstElementChild as HTMLElement | null) || e;
    const col = parse(getComputedStyle(inner).color); if (!col) continue;
    const rg = document.createRange(); rg.selectNodeContents(e); const b = rg.getBoundingClientRect();
    const bl = under(b); if (bl == null) continue;
    const tl = lum(...col);
    if (ratio(tl, bl) >= 2.6) continue;
    const white = ratio(1, bl) >= ratio(0, bl);
    inner.style.color = white ? "#ffffff" : "#111111";
    inner.querySelectorAll<HTMLElement>("*").forEach((x) => { if (!parse(getComputedStyle(x).backgroundColor)) x.style.color = white ? "#ffffff" : "#111111"; });
    inner.style.textShadow = white ? "0 1px 12px rgba(0,0,0,.35)" : "0 1px 10px rgba(255,255,255,.35)";
    changed++;
  }
  // the logo
  for (const e of ad.querySelectorAll<HTMLElement>('[style*="--l:logo"]')) {
    const im = e.querySelector("img"), tx = e.querySelector<HTMLElement>("span");
    const b = (im || tx || e).getBoundingClientRect(); const bl = under(b); if (bl == null) continue;
    if (tx && !im) {
      const col = parse(getComputedStyle(tx).color); if (!col || ratio(lum(...col), bl) >= 2.6) continue;
      tx.style.color = ratio(1, bl) >= ratio(0, bl) ? "#ffffff" : "#111111"; changed++; continue;
    }
    if (!im) continue;
    // how light the logo itself is (its visible pixels)
    let ll = 0.5;
    try {
      const li = await loadImg(im.src), lc = document.createElement("canvas"); lc.width = 64; lc.height = Math.max(1, Math.round(64 * li.naturalHeight / li.naturalWidth));
      const lg = lc.getContext("2d", { willReadFrequently: true })!; lg.drawImage(li, 0, 0, lc.width, lc.height);
      const d = lg.getImageData(0, 0, lc.width, lc.height).data; let t = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { t += lum(d[i], d[i + 1], d[i + 2]); n++; }
      if (n) ll = t / n;
    } catch { continue; }
    if (ratio(ll, bl) >= 2.6) continue;
    im.style.filter = ratio(1, bl) >= ratio(0, bl) ? "brightness(0) invert(1)" : "brightness(0)";
    changed++;
  }
  return changed;
}
