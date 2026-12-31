// Minimal prop scenes, like the listing images of Astrotalk and Tyohar: a clean colour backdrop (any colour, brand
// colour too) with a few real-looking props beside the product: stones, cowrie shells, a diya and marigolds, rose
// petals, water droplets, leaves and jasmine, or window light. The props are drawn once in code (public/statics/props,
// a layer behind the product and one in front); the backdrop is painted here in the browser. No AI: ₹0 a photo.
export type PropSize = "1x1" | "4x5" | "9x16";
export type PropScene = { id: string; name: string; fits: string[]; colors: [string, string][]; window: boolean };
export const PROP_GEO: Record<PropSize, { foot: number; hz: number }> = {"1x1": {"foot": 0.8, "hz": 0.56}, "4x5": {"foot": 0.79, "hz": 0.6}, "9x16": {"foot": 0.74, "hz": 0.62}};
export const PROP_SCENES: PropScene[] = [
  { id: "diya", name: "Diya & marigold", fits: ["devotional", "decor", "food", "candles", "jewellery"], colors: [["cream", "#f2e6d2"], ["maroon", "#7a1e2c"], ["mustard", "#e7b850"], ["ivory", "#f6efe4"]], window: false },
  { id: "stones", name: "Stones", fits: ["skincare", "supplements", "decor", "devotional", "fragrance"], colors: [["sand", "#d8c8b0"], ["slate grey", "#a9aaa6"], ["sage", "#c9d2bd"], ["terracotta", "#c98b6b"]], window: false },
  { id: "shells", name: "Cowrie shells", fits: ["devotional", "jewellery", "skincare", "fragrance"], colors: [["peach", "#f3cfb5"], ["blush", "#f2d3d6"], ["ivory", "#f4ede2"], ["aqua", "#bfe0e0"]], window: false },
  { id: "petals", name: "Rose petals", fits: ["skincare", "fragrance", "jewellery", "makeup", "devotional"], colors: [["blush", "#f1cfcf"], ["ivory", "#f6efe4"], ["lilac", "#d9cde8"], ["dusty rose", "#e9b8b0"]], window: false },
  { id: "drops", name: "Water droplets", fits: ["skincare", "beverage", "haircare", "fragrance"], colors: [["mint", "#cfe8de"], ["aqua", "#bfe0ea"], ["powder blue", "#cfdcf0"], ["lavender", "#e5ddf0"]], window: false },
  { id: "leaves", name: "Leaves & jasmine", fits: ["skincare", "haircare", "supplements", "food", "beverage"], colors: [["sage", "#d6dcc8"], ["ivory", "#f4efe4"], ["mint", "#cfe3d6"], ["sand", "#e8dcc6"]], window: false },
  { id: "window", name: "Colour & window light", fits: [], colors: [["terracotta", "#c96f4f"], ["cobalt", "#3456a6"], ["butter", "#f2d27a"], ["emerald", "#2f7a5b"], ["pink", "#e88aa8"]], window: true },
];
export const propById = (id: string) => PROP_SCENES.find((x) => x.id === id);
const rgb = (h: string) => { const v = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) || 0); };
const css = (c: number[], k = 1) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(",")})`;
// The backdrop: a seamless studio sweep in this colour (darker wall, soft bend, lighter floor), a soft key light from
// the top left, a gentle vignette, and for the window scene a window's light falling across wall and floor
export function paintBackdrop(hex: string, W: number, H: number, sz: PropSize, win: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d")!;
  const col = rgb(hex), hz = PROP_GEO[sz].hz * H, bend = W * 0.12;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, css(col, 0.88)); g.addColorStop(Math.max(0.01, (hz - bend) / H), css(col, 0.95)); g.addColorStop(Math.min(0.99, (hz + bend) / H), css(col, 1.0)); g.addColorStop(1, css(col, 1.05));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const lum = (0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2]) / 255;
  const r = x.createRadialGradient(W * 0.3, H * 0.25, 0, W * 0.3, H * 0.25, Math.max(W, H) * 0.75);
  r.addColorStop(0, `rgba(255,252,246,${(0.24 * (1 - lum) + 0.06).toFixed(3)})`); r.addColorStop(1, "rgba(255,252,246,0)");
  x.fillStyle = r; x.fillRect(0, 0, W, H);
  if (win) {
    const l = document.createElement("canvas"); l.width = W; l.height = H; const lx = l.getContext("2d")!;
    const x0 = W * 0.42; lx.fillStyle = "#fff"; lx.beginPath(); lx.moveTo(x0, H * 0.05); lx.lineTo(W * 1.1, 0); lx.lineTo(W * 1.1, H); lx.lineTo(x0 + W * 0.25, H); lx.closePath(); lx.fill();
    lx.strokeStyle = "#000"; lx.lineWidth = W * 0.025; lx.globalCompositeOperation = "destination-out";
    for (let k = 1; k < 3; k++) { const t = k / 3; lx.beginPath(); lx.moveTo(x0 + (W * 1.1 - x0) * t, 0); lx.lineTo(x0 + W * 0.25 + (W * 1.1 - x0 - W * 0.25) * t, H); lx.stroke(); }
    lx.beginPath(); lx.moveTo(x0, H * 0.42); lx.lineTo(W * 1.1, H * 0.4); lx.stroke();
    x.save(); x.globalAlpha = 0.14; x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.restore();
    x.save(); x.filter = `blur(${Math.round(W * 0.006)}px)`; x.globalAlpha = 0.34; x.globalCompositeOperation = "soft-light"; x.drawImage(l, 0, 0); x.globalAlpha = 0.16; x.globalCompositeOperation = "screen"; x.drawImage(l, 0, 0); x.restore();
  }
  const v = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.8);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.2)"); x.fillStyle = v; x.fillRect(0, 0, W, H);
  return c;
}
