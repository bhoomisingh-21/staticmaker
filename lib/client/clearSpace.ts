// Browser-only. Keeps the logo and every block of words off the product in a remixed ad. It finds the product
// in the picture (objectGrid), then:
//   1. slides or gently zooms the picture (up to 25%) so the product moves out from under the words, keeping
//      the whole product in the frame, and
//   2. moves any group of words that still sits on it (a heading with its kicker, a label with its box, the
//      logo) to the nearest clear spot, as one piece, so the design's order never changes.
import type { ObjGrid } from "./segment";

const WORDS = '[style*="--l:txt"],[style*="--l:list"],[style*="--l:chat"],[style*="--l:logo"]';
type R = { x: number; y: number; w: number; h: number };
type Group = { els: HTMLElement[]; r: R };
type View = { m: number; px: number; py: number }; // picture zoom and slide (px of the ad)

const inter = (a: R, b: R) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const union = (a: R, b: R): R => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };

function textBox(e: HTMLElement, k: number, o: DOMRect): R | null {
  let b: DOMRect;
  if (/--l:logo/.test(e.getAttribute("style") || "")) b = ((e.firstElementChild as HTMLElement | null) || e).getBoundingClientRect();
  else { const rg = document.createRange(); rg.selectNodeContents(e); b = rg.getBoundingClientRect(); }
  if (!b.width || !b.height) return null;
  return { x: (b.left - o.left) / k, y: (b.top - o.top) / k, w: b.width / k, h: b.height / k };
}

// is this point of the ad on the product, with the picture drawn to cover W×H and then zoomed/slid by v
function probe(grid: ObjGrid, W: number, H: number, v: View) {
  const s = Math.max(W / grid.w, H / grid.h) * v.m;
  const ox = (grid.w * s - W) / 2 - v.px, oy = (grid.h * s - H) / 2 - v.py;
  return (x: number, y: number) => { const gx = Math.floor((x + ox) / s), gy = Math.floor((y + oy) / s); return gx >= 0 && gy >= 0 && gx < grid.w && gy < grid.h && grid.g[gy * grid.w + gx] === 1; };
}
function share(r: R, on: (x: number, y: number) => boolean): number {
  let n = 0, hit = 0; const st = Math.max(2, Math.min(r.w, r.h) / 10);
  for (let y = r.y; y < r.y + r.h; y += st) for (let x = r.x; x < r.x + r.w; x += st) { n++; if (on(x, y)) hit++; }
  return n ? hit / n : 0;
}
// where the product ends up in the ad for a view (to keep it whole and inside the frame)
function productBox(grid: ObjGrid, W: number, H: number, v: View): R | null {
  let x0 = grid.w, y0 = grid.h, x1 = -1, y1 = -1;
  for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) if (grid.g[y * grid.w + x]) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const s = Math.max(W / grid.w, H / grid.h) * v.m, ox = (grid.w * s - W) / 2 - v.px, oy = (grid.h * s - H) / 2 - v.py;
  return { x: x0 * s - ox, y: y0 * s - oy, w: (x1 - x0 + 1) * s, h: (y1 - y0 + 1) * s };
}

function groups(ad: HTMLElement, W: number): Group[] {
  const o = ad.getBoundingClientRect(), k = o.width / W;
  const boxes = [...ad.querySelectorAll<HTMLElement>('[style*="--l:box"]')].map((e) => { const b = e.getBoundingClientRect(); return { e, r: { x: (b.left - o.left) / k, y: (b.top - o.top) / k, w: b.width / k, h: b.height / k } }; });
  const out: Group[] = [];
  for (const e of ad.querySelectorAll<HTMLElement>(WORDS)) {
    let r = textBox(e, k, o); if (!r) continue;
    const els = [e];
    for (const b of boxes) if (b.r.w * b.r.h < W * W * 0.25 && inter(b.r, r) > r.w * r.h * 0.5) { els.push(b.e); r = union(r, b.r); }
    out.push({ els, r });
  }
  return out;
}
// groups that sit close together (a kicker over its heading, a stack of labels) move as one piece
function clusters(gs: Group[], H: number): Group[] {
  const out: Group[] = gs.map((g) => ({ els: [...g.els], r: { ...g.r } }));
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < out.length && !merged; i++) for (let j = i + 1; j < out.length && !merged; j++) {
      const a = out[i].r, b = out[j].r, gap = H * 0.025;
      if (inter({ x: a.x, y: a.y - gap, w: a.w, h: a.h + gap * 2 }, b) > 0) { out[i] = { els: [...out[i].els, ...out[j].els], r: union(a, b) }; out.splice(j, 1); merged = true; }
    }
  }
  return out;
}

export function worstOverlap(root: HTMLElement, grid: ObjGrid, W: number, H: number): number {
  const ad = root.querySelector<HTMLElement>(".ms") || root, on = probe(grid, W, H, { m: 1, px: 0, py: 0 });
  return Math.max(0, ...groups(ad, W).map((g) => share(g.r, on)));
}

// Returns how much the worst piece of words still sits on the product afterwards (0–1)
export function clearOfProduct(root: HTMLElement | null, grid: ObjGrid | null, W: number, H: number): number {
  if (!root || !grid) return 0;
  const ad = root.querySelector<HTMLElement>(".ms") || root;
  const gs = groups(ad, W);
  if (!gs.length) return 0;
  const cost = (v: View) => gs.reduce((a, g) => a + share(g.r, probe(grid, W, H, v)) * g.r.w * g.r.h, 0);
  // 1. slide or zoom the picture, keeping the whole product inside the frame
  let view: View = { m: 1, px: 0, py: 0 }, best = cost(view);
  const p0 = productBox(grid, W, H, view);
  if (best > 0 && p0) {
    for (const m of [1, 1.12, 1.25]) {
      const rx = (W * (m - 1)) / 2, ry = (H * (m - 1)) / 2;
      for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
        const v = { m, px: (i / 6) * rx, py: (j / 6) * ry };
        const pb = productBox(grid, W, H, v);
        if (!pb || pb.x < W * 0.02 || pb.y < H * 0.02 || pb.x + pb.w > W * 0.98 || pb.y + pb.h > H * 0.98) continue;
        const c = cost(v) + (m - 1) * W * H * 0.02; // a small price on zooming, so it only zooms when it helps
        if (c < best * 0.85) { best = c; view = v; }
      }
    }
    if (view.m !== 1 || view.px || view.py) {
      const img = ad.querySelector<HTMLElement>(":scope > img");
      if (img) { img.style.transformOrigin = "50% 50%"; img.style.transform = `translate(${view.px.toFixed(1)}px,${view.py.toFixed(1)}px) scale(${view.m})`; }
    }
  }
  // 2. move any piece of words that still sits on the product, as one piece
  const on = probe(grid, W, H, view), M = W * 0.03;
  const cs = clusters(gs, H);
  let moved = 0;
  cs.forEach((c, i) => {
    if (share(c.r, on) < 0.02) return;
    let pick: [number, number] | null = null, bestD = Infinity;
    const steps = 24;
    for (let iy = -steps; iy <= steps; iy++) for (let ix = -steps; ix <= steps; ix++) {
      const dx = (ix / steps) * W * 0.35, dy = (iy / steps) * H * 0.35, d = Math.hypot(dx * 1.3, dy);
      if (d >= bestD) continue;
      const r = { x: c.r.x + dx, y: c.r.y + dy, w: c.r.w, h: c.r.h };
      if (r.x < M || r.y < M || r.x + r.w > W - M || r.y + r.h > H - M) continue;
      if (share(r, on) > 0.015) continue;
      if (cs.some((o, j) => j !== i && inter(o.r, r) > 0)) continue;
      pick = [dx, dy]; bestD = d;
    }
    if (!pick) return;
    for (const e of c.els) { e.style.left = (parseFloat(e.style.left) || 0) + pick[0] + "px"; e.style.top = (parseFloat(e.style.top) || 0) + pick[1] + "px"; }
    c.r = { ...c.r, x: c.r.x + pick[0], y: c.r.y + pick[1] };
    moved++;
  });
  return Math.max(0, ...cs.map((c) => share(c.r, on)));
}
