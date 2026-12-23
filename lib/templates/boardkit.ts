// Shared bits for the formats from the "98 Static Ads" inspiration board (board-*.ts).
import type { AdData, Field, Group, Stage, Template } from "./types";
import { esc, mix, on, pad, tall } from "./kit";

type Def = {
  id: string; name: string; stage: Stage; group: Group; why: string; tip?: string; usesPhoto?: boolean;
  fields: Field[]; en: Record<string, string>; hl?: Record<string, string>;
  render: Template["render"];
};
// Build a template; Hinglish words fall back to English where a format has no natural Hinglish version
export const T = (d: Def): Template => ({ id: d.id, name: d.name, stage: d.stage, group: d.group, inspired: [], why: d.why, tip: d.tip, usesPhoto: d.usesPhoto, fields: d.fields, sample: { en: d.en, hl: { ...d.en, ...(d.hl || {}) } }, render: d.render });

export const F = (key: string, label: string, kind?: Field["kind"], hint?: string): Field => ({ key, label, ...(kind ? { kind } : {}), ...(hint ? { hint } : {}) });

// iPhone-style status bar
export const status = (c = "#111", time = "9:41") => `<div class="row" style="justify-content:space-between;font:600 28px/1 var(--f-inter,Inter),sans-serif;color:${c};padding:0 8px"><span>${time}</span><span style="letter-spacing:4px">▂▄▆ ◔ ▮</span></div>`;

// Top padding that respects the Reels safe area on 9:16
export const topPad = (w: number, h: number, sq = 48) => (tall(w, h) ? pad(w, h).t : sq);
export const botPad = (w: number, h: number, sq = 48) => (tall(w, h) ? pad(w, h).b : sq);

// Handwriting, line by line
export const hand = (s: string, size: number, color: string, font = "fh") =>
  String(s || "").split(/\n/).map((l) => `<div class="${font}" style="font-size:${size}px;color:${color};line-height:1.15">${esc(l)}</div>`).join("");

// A soft tint of a brand colour, for backgrounds that should never look loud
export const tint = (c: string, t = 0.9) => mix(c, "#FFFFFF", t);
export const textOn = (bg: string, d: AdData) => on(bg, d.brand.ink, "#FFFFFF");
