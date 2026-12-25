"use client";
// Free, instant text change on an AI-drawn ad (no AI, no credits): drag a box over the old words, type the new ones.
// The old words are painted over with the colours around the box, then the new words are drawn in a matching
// colour, fitted to the box. Works best on plain or gradient areas, buttons and stickers.
import { useEffect, useRef, useState } from "react";

type Box = { x: number; y: number; w: number; h: number }; // 0..1 of the image
type Font = "bold" | "sans" | "serif" | "hand";
export type Swap = { from: string; to: string };

const cssVar = (name: string, fb: string) => {
  try { const v = getComputedStyle(document.querySelector(".cm") || document.body).getPropertyValue(name).trim(); return v ? `${v}, ${fb}` : fb; } catch { return fb; }
};
const FONTS: Record<Font, { label: string; family: () => string; weight: number }> = {
  bold: { label: "Bold", family: () => cssVar("--f-archivo", '"Arial Black", Arial, sans-serif'), weight: 900 },
  sans: { label: "Clean", family: () => cssVar("--f-inter", "Inter, Arial, sans-serif"), weight: 700 },
  serif: { label: "Serif", family: () => cssVar("--f-serif", "Georgia, serif"), weight: 400 },
  hand: { label: "Handwritten", family: () => cssVar("--f-caveat", "cursive"), weight: 700 },
};

function load(src: string) { return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

// Paint the box over with a smooth blend of the colours just outside it, and work out the old text's colour
async function apply(src: string, box: Box, text: string, font: Font, color: string | "auto", align: CanvasTextAlign, erase: boolean) {
  const img = await load(src);
  const W = img.naturalWidth, H = img.naturalHeight;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d", { willReadFrequently: true })!;
  cx.drawImage(img, 0, 0);
  let x0 = Math.max(1, Math.round(box.x * W)), y0 = Math.max(1, Math.round(box.y * H));
  let x1 = Math.min(W - 2, Math.round((box.x + box.w) * W)), y1 = Math.min(H - 2, Math.round((box.y + box.h) * H));
  const tx0 = x0, ty0 = y0, tx1 = x1, ty1 = y1; // the box they drew: the new words go here
  const all = cx.getImageData(0, 0, W, H), p = all.data;
  const at = (x: number, y: number) => { const i = (Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4; return [p[i], p[i + 1], p[i + 2]]; };
  const median = (cs: number[][]) => [0, 1, 2].map((k) => cs.map((c) => c[k]).sort((m, n) => m - n)[cs.length >> 1]);
  const ringOf = () => { const r: number[][] = []; for (let x = x0; x <= x1; x += 2) r.push(at(x, y0 - 4), at(x, y1 + 4)); for (let y = y0; y <= y1; y += 2) r.push(at(x0 - 4, y), at(x1 + 4, y)); return r; };
  const bg = median(ringOf());
  const far = (c: number[]) => Math.hypot(c[0] - bg[0], c[1] - bg[1], c[2] - bg[2]) > 90;
  // old words often poke out of the box they drew: grow it while the edge just outside still cuts through letters
  if (erase) {
    const maxX = Math.round((x1 - x0) * 0.25) + 6, maxY = Math.round((y1 - y0) * 0.5) + 6;
    const inkRow = (y: number) => { let n = 0; for (let x = x0; x <= x1; x += 2) if (far(at(x, y))) n++; return n > (x1 - x0) / 2 * 0.02; };
    const inkCol = (x: number) => { let n = 0; for (let y = y0; y <= y1; y += 2) if (far(at(x, y))) n++; return n > (y1 - y0) / 2 * 0.04; };
    for (let k = 0; k < maxY && y0 > 6 && inkRow(y0 - 2); k++) y0--;
    for (let k = 0; k < maxY && y1 < H - 7 && inkRow(y1 + 2); k++) y1++;
    for (let k = 0; k < maxX && x0 > 6 && inkCol(x0 - 2); k++) x0--;
    for (let k = 0; k < maxX && x1 < W - 7 && inkCol(x1 + 2); k++) x1++;
    y0 = Math.max(1, y0 - 3); y1 = Math.min(H - 2, y1 + 3); x0 = Math.max(1, x0 - 3); x1 = Math.min(W - 2, x1 + 3);
  }
  const bw = x1 - x0, bh = y1 - y0;
  let ink = "";
  if (color === "auto") {
    let n = 0, r = 0, g = 0, b = 0;
    for (let y = ty0; y < ty1; y += 2) for (let x = tx0; x < tx1; x += 2) { const c = at(x, y); if (far(c)) { n++; r += c[0]; g += c[1]; b += c[2]; } }
    ink = n > ((tx1 - tx0) * (ty1 - ty0)) / 4 / 50 ? `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})` : lum(bg[0], bg[1], bg[2]) > 140 ? "#141414" : "#FFFFFF";
  } else ink = color;
  if (erase) {
    // smooth fill from the background around the area: top and bottom bands, and the left/right edge of each row
    // (each sample is a median over a small window, so a stray letter can't leave a streak)
    const band = (y: number) => median(Array.from({ length: 24 }, (_, i) => at(x0 + Math.round((bw * i) / 23), y)));
    const top = band(y0 - 5), bot = band(y1 + 5);
    const side = (x: number, y: number) => median([-6, -3, 0, 3, 6].map((d) => at(x, y + d)));
    const out = cx.createImageData(bw, bh), o = out.data;
    for (let y = 0; y < bh; y++) {
      const L = side(x0 - 5, y0 + y), R = side(x1 + 5, y0 + y), ty = y / Math.max(1, bh - 1);
      for (let x = 0; x < bw; x++) {
        const tx = x / Math.max(1, bw - 1), i = (y * bw + x) * 4;
        for (let k = 0; k < 3; k++) o[i + k] = Math.round(((L[k] * (1 - tx) + R[k] * tx) + (top[k] * (1 - ty) + bot[k] * ty)) / 2);
        o[i + 3] = 255;
      }
    }
    cx.putImageData(out, x0, y0);
  }
  // fit the new words into the box: wrap, then shrink until they fit
  const f = FONTS[font], fam = f.family();
  const bw2 = tx1 - tx0, bh2 = ty1 - ty0;
  let size = Math.round(bh2 * 0.86), lines: string[] = [];
  const words = text.trim().split(/\s+/);
  for (; size > 8; size -= Math.max(1, Math.round(size * 0.05))) {
    cx.font = `${f.weight} ${size}px ${fam}`;
    lines = []; let cur = "";
    for (const w of words) { const t = cur ? cur + " " + w : w; if (cx.measureText(t).width <= bw2 * 0.96 || !cur) cur = t; else { lines.push(cur); cur = w; } }
    if (cur) lines.push(cur);
    const tooWide = lines.some((l) => cx.measureText(l).width > bw2 * 0.98);
    if (!tooWide && lines.length * size * 1.08 <= bh2) break;
  }
  cx.fillStyle = ink; cx.textBaseline = "middle"; cx.textAlign = align;
  const lh = size * 1.08, top0 = ty0 + bh2 / 2 - (lines.length * lh) / 2 + lh / 2;
  const tx = align === "left" ? tx0 + bw2 * 0.02 : align === "right" ? tx1 - bw2 * 0.02 : tx0 + bw2 / 2;
  lines.forEach((l, i) => cx.fillText(l, tx, top0 + i * lh));
  return cv.toDataURL("image/png");
}

export default function TextFix({ img, swaps = [], onApply, onCancel }: { img: string; swaps?: Swap[]; onApply: (img: string, text: string) => void; onCancel: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [step, setStep] = useState(0); // which suggested swap we're on
  const [text, setText] = useState(swaps[0]?.to || "");
  const [font, setFont] = useState<Font>("bold");
  const [color, setColor] = useState<string>("auto");
  const [align, setAlign] = useState<CanvasTextAlign>("center");
  const [erase, setErase] = useState(true);
  const [src, setSrc] = useState(img);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setText(swaps[step]?.to || ""); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = (e: React.PointerEvent) => { const r = stage.current!.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  const cur = swaps[step];

  return (
    <div className="cm-pane tf">
      <p className="cm-why">{cur ? <>Drag a box over <b>“{cur.from}”</b> on the ad. I&apos;ll swap in your new words. Free and instant: the picture isn&apos;t redrawn.</> : <>Drag a box over the words you want to change, then type the new words. Free and instant: the picture isn&apos;t redrawn.</>}</p>
      <div ref={stage} className="tf-stage"
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); const p = pos(e); setDrag(p); setBox({ x: p.x, y: p.y, w: 0, h: 0 }); }}
        onPointerMove={(e) => { if (!drag) return; const p = pos(e); setBox({ x: Math.min(drag.x, p.x), y: Math.min(drag.y, p.y), w: Math.abs(p.x - drag.x), h: Math.abs(p.y - drag.y) }); }}
        onPointerUp={() => setDrag(null)}>
        <img src={src} alt="Your ad" draggable={false} />
        {box && box.w > 0 && <div className="tf-box" style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }} />}
      </div>
      <label className="cm-field">New words<input className="cm-in" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type the new words" /></label>
      <div className="tf-opts">
        <span className="cm-seg small">{(Object.keys(FONTS) as Font[]).map((k) => <button key={k} type="button" className={font === k ? "on" : ""} onClick={() => setFont(k)}>{FONTS[k].label}</button>)}</span>
        <span className="cm-seg small">{(["left", "center", "right"] as CanvasTextAlign[]).map((a) => <button key={a} type="button" className={align === a ? "on" : ""} onClick={() => setAlign(a)}>{a === "left" ? "⇤" : a === "right" ? "⇥" : "↔"}</button>)}</span>
        <label className="tf-col">Colour <select className="cm-in" value={color === "auto" ? "auto" : "pick"} onChange={(e) => setColor(e.target.value === "auto" ? "auto" : "#141414")}><option value="auto">Match the old text</option><option value="pick">Choose…</option></select>{color !== "auto" && <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Text colour" />}</label>
        <label className="tf-col"><input type="checkbox" checked={erase} onChange={(e) => setErase(e.target.checked)} /> Remove the old words</label>
      </div>
      <div className="cm-pane-foot">
        <button className="ghost" type="button" onClick={onCancel}>{src !== img ? "Done" : "Cancel"}</button>
        <button type="button" disabled={busy || !box || box.w < 0.01 || box.h < 0.01 || !text.trim()} onClick={async () => {
          setBusy(true);
          try {
            const out = await apply(src, box!, text, font, color, align, erase);
            setSrc(out); setBox(null);
            onApply(out, text);
            if (step + 1 < swaps.length) setStep(step + 1); else if (swaps.length) onCancel();
          } finally { setBusy(false); }
        }}>{busy ? "Changing…" : "Change the words"}</button>
      </div>
    </div>
  );
}
