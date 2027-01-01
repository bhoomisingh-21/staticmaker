// Browser-only. The product photo FLUX copies from: of the product's photos, the one that shows it alone and
// clearly, cropped to the main product, so a box, gift, card or words beside it never end up in the picture.
// A free vision model picks it (/api/remix/pickref); without one, the first photo is used as it is.
import { proxied, shrink } from "./images";

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
const memo = new Map<string, Promise<string>>();

export function productRef(photos: string[], product: string, size = 640): Promise<string> {
  const list = [...new Set(photos.filter(Boolean))].slice(0, 9);
  const key = list.map((x) => x.slice(-80) + x.length).join("|") + size;
  if (!memo.has(key)) memo.set(key, pick(list, product, size).catch(() => shrink(proxied(list[0]), size, 0.92)));
  return memo.get(key)!;
}

// The clearest photo of the product alone, as it is (not cropped): the main photo shown and used everywhere
const bestMemo = new Map<string, Promise<string>>();
export function bestPhoto(photos: string[], product: string): Promise<string> {
  const list = [...new Set(photos.filter(Boolean))].slice(0, 9);
  const key = list.map((x) => x.slice(-80) + x.length).join("|");
  if (!bestMemo.has(key)) bestMemo.set(key, choose(list, product).then((c) => c.s).catch(() => list[0]));
  return bestMemo.get(key)!;
}

async function pick(list: string[], product: string, size: number): Promise<string> {
  const { im, box } = await choose(list, product);
  const [x0, y0, x1, y1] = box.map((v) => v / 100);
  // a box around a small part of the photo (a picture printed on the product, one detail) is not the product: keep it whole
  const area = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
  const W = im.naturalWidth, H = im.naturalHeight, m = 0.05;
  const [sx, sy, ex, ey] = area < 0.35 ? [0, 0, W, H] : [Math.max(0, (x0 - m) * W), Math.max(0, (y0 - m) * H), Math.min(W, (x1 + m) * W), Math.min(H, (y1 + m) * H)];
  const cw = ex - sx, chh = ey - sy, k = Math.min(1, size / Math.max(cw, chh));
  const c = document.createElement("canvas"); c.width = Math.round(cw * k); c.height = Math.round(chh * k);
  c.getContext("2d")!.drawImage(im, sx, sy, cw, chh, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.92);
}

async function choose(list: string[], product: string): Promise<{ s: string; im: HTMLImageElement; box: number[] }> {
  const imgs = (await Promise.all(list.map((s) => load(proxied(s)).catch(() => null))));
  const ok = list.map((s, i) => ({ s, im: imgs[i] })).filter((x): x is { s: string; im: HTMLImageElement } => !!x.im);
  if (!ok.length) throw new Error("no photo");
  // one sheet, 3 across, numbered
  const C = 300, cols = Math.min(3, ok.length), rows = Math.ceil(ok.length / 3);
  const sh = document.createElement("canvas"); sh.width = cols * C; sh.height = rows * C;
  const g = sh.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, sh.width, sh.height);
  ok.forEach(({ im }, i) => {
    const x = (i % 3) * C, y = Math.floor(i / 3) * C, k = Math.min((C - 16) / im.naturalWidth, (C - 16) / im.naturalHeight);
    const w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.drawImage(im, x + (C - w) / 2, y + (C - h) / 2, w, h);
    g.strokeStyle = "#999"; g.strokeRect(x + 0.5, y + 0.5, C - 1, C - 1);
    g.fillStyle = "#e00"; g.fillRect(x + 4, y + 4, 30, 30); g.fillStyle = "#fff"; g.font = "bold 22px sans-serif"; g.fillText(String(i + 1), x + 12, y + 27);
  });
  const r = await fetch("/api/remix/pickref", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sheet: sh.toDataURL("image/jpeg", 0.85), n: ok.length, product }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || typeof j.best !== "number") throw new Error("no pick");
  const { s: src, im } = ok[Math.min(ok.length - 1, j.best)];
  const box = Array.isArray(j.box) && j.box.length === 4 ? (j.box as number[]) : [0, 0, 100, 100];
  return { s: src, im, box };
}
