// Smart layout: a free vision model looks at the finished ad (the template with this product and its words in it)
// and suggests small, safe changes so it suits the product: the product's size and place, and moving, resizing,
// recolouring or hiding a word layer that clashes. The code then draws it sharp. Free (Gemini free key, or
// Cloudflare's free daily vision allowance); never the paid image keys.
import type { Adj } from "@/lib/templates/types";

export type LayoutLayer = { i: number; kind: string; box: number[]; text?: string; color?: string };

export const layoutSchema = {
  type: "OBJECT",
  properties: {
    product: { type: "OBJECT", properties: { scale: { type: "NUMBER" }, dx: { type: "NUMBER" }, dy: { type: "NUMBER" } } },
    layers: { type: "ARRAY", items: { type: "OBJECT", properties: { i: { type: "INTEGER" }, dx: { type: "NUMBER" }, dy: { type: "NUMBER" }, scale: { type: "NUMBER" }, color: { type: "STRING" }, hide: { type: "BOOLEAN" } }, required: ["i"] } },
    notes: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["product", "layers", "notes"],
};

export function layoutPrompt(name: string, layers: LayoutLayer[]): string {
  return `You are a senior ad designer polishing a static ad for "${name}". The picture is the ad as it is now: a template with this product cut out and placed in it.
Make it look premium and made for THIS product, like a top D2C brand's ad. Suggest only small, safe changes:
- product: scale (0.7 to 1.5, 1 = as now) and dx, dy (move, in % of the ad's width and height, -15 to 15). Make the product the hero: big enough to see its detail, well placed, standing on the surface if there is one, not covered by any word, badge or sticker.
- layers: for a word layer that sits on the product, is hard to read, or fights the product: move it (dx, dy in %), scale its text (0.7 to 1.3), give it a colour that reads well (hex like #1a1a1a), or hide it if it does not belong (a badge or claim that is wrong for this product). Leave good layers alone.
- notes: up to 3 short plain sentences on what you changed and why.
If the ad already looks right, return product scale 1, dx 0, dy 0 and no layers.
Layers (i = index, box = [left, top, width, height] in % of the ad):
${layers.map((l) => `${l.i}: ${l.kind} [${l.box.map((v) => Math.round(v)).join(", ")}]${l.text ? ` "${l.text.replace(/\s+/g, " ").slice(0, 60)}"` : ""}${l.color ? ` colour ${l.color}` : ""}`).join("\n")}`;
}

const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
export function cleanLayout(x: unknown, layers: LayoutLayer[]): { adj: Adj; notes: string[] } | null {
  const o = (x && typeof x === "object" ? x : null) as Record<string, unknown> | null;
  if (!o) return null;
  const p = (o.product || {}) as Record<string, unknown>;
  const adj: Adj = { pro: { s: num(p.scale, 0.7, 1.5, 1), dx: num(p.dx, -15, 15, 0), dy: num(p.dy, -15, 15, 0) }, L: {}, by: "ai" };
  const ok = new Set(layers.map((l) => l.i));
  for (const l of Array.isArray(o.layers) ? o.layers.slice(0, 12) : []) {
    const r = (l || {}) as Record<string, unknown>; const i = Number(r.i);
    if (!ok.has(i)) continue;
    const c = typeof r.color === "string" && /^#[0-9a-f]{6}$/i.test(r.color) ? r.color : undefined;
    adj.L![i] = { dx: num(r.dx, -15, 15, 0), dy: num(r.dy, -15, 15, 0), s: num(r.scale, 0.7, 1.3, 1), ...(c ? { c } : {}), ...(r.hide === true ? { hide: true } : {}) };
  }
  const notes = (Array.isArray(o.notes) ? o.notes : []).map((n) => String(n || "").trim().slice(0, 160)).filter(Boolean).slice(0, 3);
  return { adj, notes };
}
