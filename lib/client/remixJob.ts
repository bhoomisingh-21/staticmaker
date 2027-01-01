// Browser-only. One "Remix this template" picture: FLUX redraws the template's picture with the real product
// (/api/remix), then two free checks decide whether to keep it or make it again (up to 3 tries, keeping the best):
//   1. is it still THEIR product? A free vision model compares it with their photo (/api/remix/check, 0–10)
//   2. is there room for the words? After the words are moved off the product, how much still sits on it
import { objectGrid, type ObjGrid } from "./segment";

export type RemixResult = { img: string; grid: ObjGrid | null; tries: number; inr: number; score: number | null; diffs: string[]; overlap: number };
export class RemixQuota extends Error {}

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });

function productBox(grid: ObjGrid | null, w: number, h: number): [number, number, number, number] {
  if (!grid) return [0, 0, w, h];
  let x0 = grid.w, y0 = grid.h, x1 = -1, y1 = -1;
  for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) if (grid.g[y * grid.w + x]) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  if (x1 < x0) return [0, 0, w, h];
  const k = w / grid.w, p = 0.08, bw = (x1 - x0 + 1) * k, bh = (y1 - y0 + 1) * k;
  const bx = Math.max(0, x0 * k - bw * p), by = Math.max(0, y0 * k - bh * p);
  return [bx, by, Math.min(w - bx, bw * (1 + 2 * p)), Math.min(h - by, bh * (1 + 2 * p))];
}

// Their photo (left) next to the product in the remix (right), scored by a free vision model; null = no check
export async function sameProduct(ref: string, image: string, grid: ObjGrid | null, url = "/api/remix/check"): Promise<{ score: number; diffs: string[] } | null> {
  try {
    const [a, b] = await Promise.all([load(ref), load(image)]);
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, 1024, 512);
    const fit = (img: HTMLImageElement, [sx, sy, sw, sh]: number[], dx: number) => { const k = Math.min(500 / sw, 500 / sh); g.drawImage(img, sx, sy, sw, sh, dx + (512 - sw * k) / 2, (512 - sh * k) / 2, sw * k, sh * k); };
    fit(a, [0, 0, a.naturalWidth, a.naturalHeight], 0);
    fit(b, productBox(grid, b.naturalWidth, b.naturalHeight), 512);
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: c.toDataURL("image/jpeg", 0.85) }) });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

// Keep the template exactly as it is and take FLUX's picture ONLY inside the product's spot(s), with a soft edge.
// boxes are [x, y, w, h] in % of the ad; pad widens each spot a little for a product that leans out of its frame.
export async function keepLayout(base: string, image: string, boxes: [number, number, number, number][], pad = 0): Promise<string> {
  const [a, b] = await Promise.all([load(base), load(image)]);
  const W = a.naturalWidth, H = a.naturalHeight;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.drawImage(a, 0, 0, W, H);
  const m = document.createElement("canvas"); m.width = W; m.height = H;
  const mg = m.getContext("2d")!;
  const f = Math.round(Math.min(W, H) * 0.012); // soft edge
  if (pad) mg.filter = `blur(${f}px)`; // a product that may lean out: soft edge. A photo frame: its own crisp rounded edge
  mg.fillStyle = "#000";
  for (const [x, y, w, h] of boxes) {
    const px = (w * pad) / 100 * W / 100, py = (h * pad) / 100 * H / 100;
    const rx = Math.max(0, (x / 100) * W - px), ry = Math.max(0, (y / 100) * H - py), rw = (w / 100) * W + 2 * px, rh = (h / 100) * H + 2 * py;
    if (pad) mg.fillRect(rx, ry, rw, rh);
    else { mg.beginPath(); mg.roundRect(rx, ry, rw, rh, Math.min(W, H) * 0.02); mg.fill(); }
  }
  const t = document.createElement("canvas"); t.width = W; t.height = H;
  const tg = t.getContext("2d")!; tg.drawImage(b, 0, 0, W, H); tg.globalCompositeOperation = "destination-in"; tg.drawImage(m, 0, 0);
  g.drawImage(t, 0, 0);
  return c.toDataURL("image/jpeg", 0.92);
}

export async function remixAd(o: {
  tpl: string; size: string; product: string;
  base: string;            // data URL: the template's own picture (photo-led) or its empty background
  ref: string;             // data URL: their product photo, at most 512 px
  orig?: string;           // data URL: the original ad, where the product's place is judged from (inpic layouts)
  check?: boolean;         // false: a restyled background with no product, so no product check and one try
  measure: (img: string, grid: ObjGrid | null) => Promise<number>; // what still sits on the product after the words move
  onNote?: (t: string) => void;
  tries?: number;
  keep?: { boxes: [number, number, number, number][]; pad: number }; // a designed layout: only the product spot may change
}): Promise<RemixResult> {
  const check = o.check !== false, max = check ? o.tries ?? 2 : 1; // at most 2 tries: each one uses the free daily FLUX allowance
  let best: (RemixResult & { q: number }) | null = null, inr = 0, tries = 0, err = "";
  for (let a = 0; a < max; a++) {
    o.onNote?.(a ? `Try ${a + 1} of ${max}: making it truer to your product…` : "Making the premium version…");
    const r = await fetch("/api/remix", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tpl: o.tpl, size: o.size, base: o.base, ref: o.ref, orig: o.orig, product: o.product }) });
    const j = await r.json().catch(() => ({ error: "No answer." }));
    if (r.status === 429 && j.code === "quota") { if (best) break; throw new RemixQuota(j.error); }
    if (!r.ok) { err = j.error || "The premium picture failed."; break; }
    tries++; inr += j.inr || 0;
    if (o.keep?.boxes.length && j.image) j.image = await keepLayout(o.base, j.image, o.keep.boxes, o.keep.pad).catch(() => j.image);
    if (!check) { best = { img: j.image, grid: null, tries, inr, score: null, diffs: [], overlap: 0, q: 0 }; break; }
    o.onNote?.("Checking it's your product, with room for the words…");
    const grid = await objectGrid(j.image).catch(() => null);
    const [overlap, same] = await Promise.all([o.measure(j.image, grid), sameProduct(o.ref, j.image, grid)]);
    const score = same ? same.score : null, q = (score ?? 7) - overlap * 10;
    if (!best || q > best.q) best = { img: j.image, grid, tries, inr, score, diffs: same?.diffs || [], overlap, q };
    if ((score == null || score >= 8) && overlap < 0.05) break;
  }
  if (!best) throw new Error(err || "The premium picture failed.");
  // the checker couldn't find their product in any try: never show a picture without it
  if (check && best.score != null && best.score < 5) throw new Error("it came out without your product");
  return { img: best.img, grid: best.grid, tries, inr, score: best.score, diffs: best.diffs, overlap: best.overlap };
}
