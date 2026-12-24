// Draws a finished static on a <canvas>. Everything readable (headline, price, badge, CTA, logo)
// is drawn here with real fonts, never by an image model. Same design, three sizes.
import type { AdCopy, AdKey, Vibe, Lang } from "./copy";
import type { Scene } from "@/lib/ai/image";

export type Size = "1:1" | "4:5" | "9:16";
export const SIZES: Record<Size, [number, number]> = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920] };
export type RenderInput = {
  size: Size; layout: AdKey; vibe: Vibe; lang: Lang; seed: number;
  brand: { name: string; colors: string[]; font: string; logo?: HTMLImageElement | null };
  product: { img?: HTMLImageElement | null; whiteBg: boolean; price: number | null; was: number | null };
  copy: AdCopy; trust: string[]; scene: Scene; sceneImg?: HTMLImageElement | null;
};

// ── colour helpers ──
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const on = (bg: string, dark: string, light: string) => (contrast(bg, dark) >= contrast(bg, light) ? dark : light);
const mix = (a: string, b: string, t: number) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const rand = (seed: number) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

export function palette(colors: string[], vibe: Vibe, seed: number) {
  const c = colors.length ? colors : ["#FF5A1F", "#FF8CC6", "#FFC21A", "#17110D", "#FFF7EC"];
  const dark = c.find((x) => lum(x) < 0.05) || "#17110D", light = [...c].reverse().find((x) => lum(x) > 0.8) || "#FFF7EC";
  const brights = c.filter((x) => x !== dark && x !== light);
  const r = rand(seed);
  const primary = brights[0] || "#FF5A1F", second = brights[1] || mix(primary, light, 0.6), third = brights[2] || second;
  if (vibe === "safe") return { bg: light, ink: on(light, dark, "#FFFFFF"), accent: primary, soft: mix(primary, light, 0.82), pop: second, dark, light };
  if (vibe === "spicy") { const bg = r() > 0.5 ? primary : second; return { bg, ink: on(bg, dark, light), accent: on(bg, dark, light) === dark ? dark : light, soft: mix(bg, light, 0.25), pop: third === bg ? light : third, dark, light }; }
  return { bg: dark, ink: light, accent: primary, soft: mix(dark, primary, 0.18), pop: second, dark, light };
}

// ── text helpers ──
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/), lines: string[] = [];
  let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur);
  return lines;
}
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, maxW: number, maxLines: number, start: number, min: number) {
  let px = start;
  for (; px >= min; px -= 4) { ctx.font = font(px); const l = wrap(ctx, text, maxW); if (l.length <= maxLines && l.every((x) => ctx.measureText(x).width <= maxW)) return { px, lines: l }; }
  ctx.font = font(min); return { px: min, lines: wrap(ctx, text, maxW).slice(0, maxLines) };
}
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const rupee = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export function hasWhiteBackground(img: HTMLImageElement): boolean {
  try {
    const c = document.createElement("canvas"); c.width = 40; c.height = 40;
    const x = c.getContext("2d")!; x.drawImage(img, 0, 0, 40, 40);
    const pts = [[1, 1], [38, 1], [1, 38], [38, 38], [20, 1], [1, 20]];
    return pts.every(([px, py]) => { const d = x.getImageData(px, py, 1, 1).data; return d[0] > 232 && d[1] > 232 && d[2] > 232; });
  } catch { return false; }
}

function drawProduct(ctx: CanvasRenderingContext2D, p: RenderInput["product"], box: { x: number; y: number; w: number; h: number }, bg: string, card: string) {
  const img = p.img;
  if (!img) { // no photo: a friendly placeholder shape
    ctx.fillStyle = card; rr(ctx, box.x + box.w * 0.3, box.y + box.h * 0.1, box.w * 0.4, box.h * 0.8, 40); ctx.fill(); return;
  }
  const s = Math.min(box.w / img.width, box.h / img.height), w = img.width * s, h = img.height * s;
  const x = box.x + (box.w - w) / 2, y = box.y + (box.h - h) / 2;
  if (p.whiteBg && lum(bg) > 0.55) { ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.drawImage(img, x, y, w, h); ctx.restore(); return; }
  // Photo with its own background, or a white-background photo on a dark/colourful ad: sit it on a card
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.25)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  rr(ctx, x - 18, y - 18, w + 36, h + 36, 36); ctx.fillStyle = p.whiteBg ? "#FFFFFF" : card; ctx.fill(); ctx.restore();
  ctx.save(); rr(ctx, x, y, w, h, 24); ctx.clip(); ctx.drawImage(img, x, y, w, h); ctx.restore();
}

export async function renderAd(canvas: HTMLCanvasElement, i: RenderInput) {
  const [W, H] = SIZES[i.size];
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const u = W / 1080, pad = 76 * u;
  const tall = i.size === "9:16";
  const top = tall ? 230 * u : pad, bottom = H - (tall ? 330 * u : pad); // keep Stories/Reels UI clear
  const pal = palette(i.brand.colors, i.vibe, i.seed);
  const r = rand(i.seed + 7);
  const head = (px: number) => `${i.lang === "hi" ? 800 : 900} ${px}px ${i.lang === "hi" ? '"Baloo 2"' : `"${i.brand.font}", Archivo`}, sans-serif`;
  const body = (px: number, w = 600) => `${w} ${px}px Inter, ${i.lang === "hi" ? '"Baloo 2", ' : ""}sans-serif`;

  // ── background (Option A: drawn; Option B: AI scene image) ──
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  if (i.scene.kind === "image" && i.sceneImg) {
    const s = Math.max(W / i.sceneImg.width, H / i.sceneImg.height);
    ctx.drawImage(i.sceneImg, (W - i.sceneImg.width * s) / 2, (H - i.sceneImg.height * s) / 2, i.sceneImg.width * s, i.sceneImg.height * s);
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.45); g.addColorStop(0, pal.bg + "EE"); g.addColorStop(1, pal.bg + "00"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.45);
  } else {
    if (i.vibe === "safe") { ctx.fillStyle = pal.soft; ctx.beginPath(); ctx.arc(W * (0.5 + (r() - 0.5) * 0.2), H * 0.66, W * 0.42, 0, Math.PI * 2); ctx.fill(); }
    if (i.vibe === "spicy") { ctx.save(); ctx.translate(W / 2, H * 0.68); ctx.rotate(-0.12); ctx.fillStyle = pal.soft; ctx.fillRect(-W, -H * 0.16, W * 2, H * 0.34); ctx.restore(); }
    if (i.vibe === "wild") {
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = pal.accent; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.2, W * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.pop; ctx.beginPath(); ctx.arc(W * 0.08, H * 0.92, W * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }

  // ── logo / brand name ──
  ctx.textBaseline = "top";
  if (i.brand.logo) {
    const l = i.brand.logo, sc = Math.min((84 * u) / l.height, (300 * u) / l.width);
    if (lum(pal.bg) < 0.3 || i.vibe !== "safe") { ctx.save(); rr(ctx, pad - 14 * u, top - 12 * u, l.width * sc + 28 * u, l.height * sc + 24 * u, 18 * u); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.restore(); }
    ctx.drawImage(l, pad, top, l.width * sc, l.height * sc);
  } else { ctx.fillStyle = pal.ink; ctx.font = body(34 * u, 800); ctx.fillText(i.brand.name, pad, top); }

  const c = i.copy, innerW = W - pad * 2;
  // Square ads: text on the left, a big product on the right. Taller sizes stack text over product.
  const sq = H <= W * 1.05, colW = sq ? innerW * 0.52 : innerW;
  const sideBox = { x: pad + innerW * 0.58, y: top + 110 * u, w: innerW * 0.42, h: 0 };
  const pill = (text: string, x: number, y: number, bg: string, fg: string, px: number) => {
    // shrink to fit the ad's width, then trim with "…" if still too long
    const maxW = innerW;
    ctx.font = body(px, 700);
    while (ctx.measureText(text).width + px * 1.6 > maxW && px > 22 * u) { px -= 2 * u; ctx.font = body(px, 700); }
    while (ctx.measureText(text).width + px * 1.6 > maxW && text.length > 4) text = text.slice(0, -2).trimEnd() + "…";
    const w = ctx.measureText(text).width + px * 1.6, h = px * 2.1;
    rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.fillStyle = fg; ctx.textBaseline = "middle"; ctx.fillText(text, x + px * 0.8, y + h / 2 + 1); ctx.textBaseline = "top"; return { w, h };
  };
  const sticker = (text: string, cx: number, cy: number, rot: number) => {
    if (!text) return;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.font = head(46 * u);
    const w = ctx.measureText(text).width + 60 * u, h = 96 * u;
    rr(ctx, -w / 2, -h / 2, w, h, 22 * u); ctx.fillStyle = pal.pop === pal.bg ? pal.accent : pal.pop; ctx.fill();
    ctx.lineWidth = 5 * u; ctx.strokeStyle = pal.dark; ctx.stroke();
    ctx.fillStyle = on(pal.pop === pal.bg ? pal.accent : pal.pop, pal.dark, pal.light); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, 0, 4 * u); ctx.restore();
    ctx.textAlign = "left"; ctx.textBaseline = "top";
  };
  const priceTag = (x: number, y: number, align: "left" | "right") => {
    if (!i.product.price) return;
    ctx.textAlign = align; ctx.fillStyle = pal.ink; ctx.font = head(64 * u); ctx.fillText(rupee(i.product.price), x, y);
    if (i.product.was) {
      const pw = ctx.measureText(rupee(i.product.price)).width; ctx.font = body(36 * u, 600); ctx.globalAlpha = 0.65;
      const wx = align === "left" ? x + pw + 18 * u : x - pw - 18 * u; ctx.fillText(rupee(i.product.was), wx, y + 22 * u);
      const ww = ctx.measureText(rupee(i.product.was)).width; ctx.globalAlpha = 1; ctx.strokeStyle = pal.accent === pal.bg ? pal.ink : pal.accent; ctx.lineWidth = 5 * u;
      ctx.beginPath(); const sx = align === "left" ? wx : wx - ww; ctx.moveTo(sx - 4 * u, y + 44 * u); ctx.lineTo(sx + ww + 4 * u, y + 36 * u); ctx.stroke();
    }
    ctx.textAlign = "left";
  };
  const ctaY = bottom - 96 * u;
  const accentInk = on(pal.accent, pal.dark, pal.light);

  if (i.layout === "remix") {
    const h1 = fit(ctx, c.headline, head, colW, sq ? 4 : 3, (i.vibe === "wild" ? 150 : 118) * u, 54 * u);
    let y = top + 110 * u; ctx.fillStyle = pal.ink; ctx.font = head(h1.px);
    h1.lines.forEach((l) => { ctx.fillText(l, pad, y); y += h1.px * 0.98; });
    if (c.sub) { const s1 = fit(ctx, c.sub, (px) => body(px, 500), colW * 0.95, sq ? 3 : 2, 40 * u, 28 * u); ctx.font = body(s1.px, 500); ctx.globalAlpha = 0.85; y += 14 * u; s1.lines.forEach((l) => { ctx.fillText(l, pad, y); y += s1.px * 1.3; }); ctx.globalAlpha = 1; }
    const box = sq ? { ...sideBox, h: ctaY - sideBox.y - 30 * u } : { x: pad, y: y + 30 * u, w: innerW, h: ctaY - y - 60 * u };
    drawProduct(ctx, i.product, box, pal.bg, pal.soft);
    pill(c.cta, pad, ctaY, pal.accent, accentInk, 34 * u);
    priceTag(W - pad, ctaY + 8 * u, "right");
    if (c.badge) sticker(c.badge, W - pad - 130 * u, box.y + 50 * u, 0.12);
  }

  if (i.layout === "offer") {
    const big = c.headline;
    const f = fit(ctx, big, head, colW, 2, (i.vibe === "safe" ? 200 : 240) * u, 70 * u);
    let y = top + 120 * u; ctx.fillStyle = i.vibe === "safe" ? pal.accent : pal.ink;
    if (i.vibe === "wild") { ctx.save(); ctx.translate(pad, y); ctx.rotate(-0.05); ctx.translate(-pad, -y); }
    ctx.font = head(f.px); f.lines.forEach((l) => { ctx.fillText(l, pad, y); y += f.px * 0.9; });
    if (i.vibe === "wild") ctx.restore();
    ctx.fillStyle = pal.ink; ctx.font = body(44 * u, 700); y += 10 * u;
    const s1 = fit(ctx, c.sub, (px) => body(px, 700), colW, 2, 46 * u, 30 * u); ctx.font = body(s1.px, 700); s1.lines.forEach((l) => { ctx.fillText(l, pad, y); y += s1.px * 1.25; });
    const box = sq ? { ...sideBox, h: ctaY - sideBox.y - 30 * u } : { x: pad + innerW * 0.15, y: y + 30 * u, w: innerW * 0.85, h: ctaY - y - 160 * u };
    drawProduct(ctx, i.product, box, pal.bg, pal.soft);
    priceTag(pad, ctaY - 96 * u, "left");
    pill(c.cta, pad, ctaY, pal.ink, pal.bg, 34 * u);
    // hand-drawn underline under the offer (Spicy / Full wild)
    if (i.vibe !== "safe") { ctx.save(); ctx.strokeStyle = pal.pop === pal.bg ? pal.light : pal.pop; ctx.lineWidth = 12 * u; ctx.lineCap = "round"; ctx.font = head(f.px); const lw = Math.min(colW, ctx.measureText(f.lines[f.lines.length - 1]).width); const uy = top + 120 * u + f.lines.length * f.px * 0.9 - 6 * u; ctx.beginPath(); ctx.moveTo(pad, uy); ctx.bezierCurveTo(pad + lw * 0.3, uy - 14 * u, pad + lw * 0.7, uy + 12 * u, pad + lw, uy - 8 * u); ctx.stroke(); ctx.restore(); }
  }

  if (i.layout === "trust") {
    const h1 = fit(ctx, c.headline, head, colW, sq ? 4 : 3, 104 * u, 54 * u);
    let y = top + 110 * u; ctx.fillStyle = pal.ink; ctx.font = head(h1.px);
    h1.lines.forEach((l) => { ctx.fillText(l, pad, y); y += h1.px * 0.98; });
    const chips = i.trust.length ? i.trust.slice(0, 3) : c.sub ? [c.sub] : [];
    const chipsH = chips.length * 86 * u;
    const boxTop = y + 30 * u, boxBottom = ctaY - chipsH - 40 * u;
    if (sq) drawProduct(ctx, i.product, { ...sideBox, h: ctaY - sideBox.y - 30 * u }, pal.bg, pal.soft);
    else drawProduct(ctx, i.product, { x: pad, y: boxTop, w: innerW, h: Math.max(200 * u, boxBottom - boxTop) }, pal.bg, pal.soft);
    let cy = sq ? y + 40 * u : boxBottom + 20 * u;
    chips.forEach((t) => { pill((i.trust.length ? "✓  " : "") + t, pad, cy, "#FFFFFF", "#17110D", 34 * u); cy += 86 * u; });
    pill(c.cta, pad, ctaY, pal.accent, accentInk, 34 * u);
    priceTag(W - pad, ctaY + 8 * u, "right");
  }
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    if (!src) return res(null);
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => res(img); img.onerror = () => res(null); img.src = src;
  });
}
export async function loadFonts(family: string) {
  if (typeof document === "undefined") return;
  const loads = ['900 80px Archivo', '600 40px Inter', '700 40px Inter', '800 80px "Baloo 2"'];
  if (family && family !== "Archivo") loads.push(`900 80px "${family}"`, `800 80px "${family}"`);
  await Promise.race([Promise.all(loads.map((f) => document.fonts.load(f).catch(() => null))), new Promise((r) => setTimeout(r, 2500))]);
}
