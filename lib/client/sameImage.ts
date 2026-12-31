// Browser-only. Is this picture the same as that one (a screenshot or a resized copy of it)? A small difference hash
// (9x8 grey, left-to-right brightness steps) is compared; near-identical pictures differ in only a few of the 64 bits.
const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
async function dhash(src: string, crop = 0): Promise<number[]> {
  const im = await load(src), c = document.createElement("canvas"); c.width = 9; c.height = 8;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const w = im.naturalWidth, h = im.naturalHeight, dx = w * crop, dy = h * crop;
  g.drawImage(im, dx, dy, w - 2 * dx, h - 2 * dy, 0, 0, 9, 8);
  const d = g.getImageData(0, 0, 9, 8).data, out: number[] = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const i = (y * 9 + x) * 4, j = i + 4; out.push(d[i] + d[i + 1] + d[i + 2] > d[j] + d[j + 1] + d[j + 2] ? 1 : 0); }
  return out;
}
export async function sameImage(a: string, b: string): Promise<boolean> {
  try {
    const ha = await dhash(a);
    // a screenshot may carry a thin border or rounded corners: also try the inner part of the first picture
    for (const crop of [0, 0.03, 0.06]) {
      const hb = await dhash(b), hc = crop ? await dhash(a, crop) : ha;
      if (hc.filter((v, i) => v !== hb[i]).length <= 12) return true;
    }
    return false;
  } catch { return false; }
}
