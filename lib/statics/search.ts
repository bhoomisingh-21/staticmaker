// Search for the template library (app/templates). Finds statics by what they look like or do, not by an exact name:
// each static has layout families (before-after, us-vs-them, screenshot…), a query is matched to families through
// the words people type for them (typos, half-typed words and swapped letters are fine), then to the static's own words.
import data from "./library.json";

export type Stage = "tofu" | "mofu" | "bofu" | "festive";
export type StaticAd = { id: string; name: string; stage: Stage; fam: string[]; why: string; col: string[]; cat: string; w: number; h: number };
type Fam = { label: string; words: string[] };
type Lib = { fam: Record<string, Fam>; near: Record<string, string[]>; items: StaticAd[] };
type Indexed = StaticAd & { words: string[]; nameN: string };

export const LIB = data as unknown as Lib;
export const statics: StaticAd[] = LIB.items;
export const famLabel = (f: string) => LIB.fam[f]?.label || f;
export const thumbSrc = (id: string) => `/statics/thumb/${id}.webp`;
export const fullSrc = (id: string) => `/statics/full/${id}.webp`;
export const isWinner = (it: StaticAd) => it.col.includes("top");

const STAGE_WORDS: Record<Stage, string> = {
  tofu: "tofu top of funnel awareness cold audience hook hooks scroll stopper stop the scroll attention prospecting",
  mofu: "mofu middle of funnel consideration proof trust belief build belief convince educate warm",
  bofu: "bofu bottom of funnel conversion convert retarget retargeting remarketing close sale close the sale buy now purchase hot",
  festive: "festive seasonal season holiday festival sale",
};
const CAT_WORDS: Record<string, string> = {
  "Beauty & skincare": "beauty skincare skin care makeup cosmetics serum face cream lipstick mascara foundation fragrance perfume hair haircare",
  "Personal care": "personal care grooming deodorant soap shampoo body wash razor oral dental acne",
  "Food & drink": "food drink beverage snack coffee tea cereal water beer drinks restaurant cafe kitchen",
  "Health & supplements": "health supplement supplements vitamins protein nutrition wellness gut gym",
  "Fashion & accessories": "fashion clothing apparel clothes shoes footwear socks bags jewellery jewelry accessories eyewear sunglasses",
  "Tech & gadgets": "tech gadgets electronics wearable watch smart ring headphones earbuds sleep",
  "Software & tech": "software saas b2b app tool startup fintech pos",
  "Apps & education": "app apps edtech education course courses learning career",
  "Finance & banking": "finance banking bank fintech money loan credit card insurance",
  "Home & kitchen": "home kitchen cookware pans cleaning decor furniture appliance fragrance candle",
  "Travel": "travel luggage hotel trip holiday booking",
  "Pets": "pet pets dog cat pet food",
  "Fitness & gear": "fitness gym gear sports workout athleisure",
};
const SHORT: Record<string, string> = { b4: "before", bf: "black friday" };
// Short words that must match exactly (so "tofu" never finds "mofu", and "new" never finds "news")
const EXACT = new Set(["tofu", "mofu", "bofu", "new", "news", "off", "box", "gift", "free", "sale", "vs"]);

export function norm(s: string) {
  s = (" " + String(s || "").toLowerCase() + " ").replace(/[’']/g, "").replace(/\bv\/s\b/g, " vs ").replace(/\bb\/a\b/g, " before after ")
    .replace(/&/g, " and ").replace(/[\/\-_+|,.:;!?()"“”*]/g, " ").replace(/[^a-z0-9%#\s]/g, " ").replace(/\s+/g, " ").trim();
  return s.split(" ").map((w) => SHORT[w] || w).join(" ");
}
const stem = (w: string) => w.length > 4 && w.endsWith("ies") ? w.slice(0, -3) + "y" : w.length > 3 && w.endsWith("es") && !w.endsWith("ses") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
// Typos, missing letters and swapped neighbours; stops early once past max
function edit(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let best = Infinity;
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      best = Math.min(best, d[i][j]);
    }
    if (best > max) return max + 1;
  }
  return d[a.length][b.length];
}
// How well a typed word q matches a known word w: 1 exact, .9 same stem, .6 half typed, .5 a typo away
export function wordMatch(q: string, w: string) {
  if (q === w) return 1;
  if (EXACT.has(q) || EXACT.has(w)) return q.length >= 3 && w.startsWith(q) && !EXACT.has(w) ? 0.6 : 0;
  const sq = stem(q), sw = stem(w);
  if (sq === sw) return 0.9;
  if (q.length >= 3 && w.startsWith(q)) return 0.6;
  if (q.length >= 4 && w.length >= 4 && Math.max(q.length, w.length) >= 5 && q[0] === w[0]) {
    const max = Math.min(q.length, w.length) >= 7 ? 2 : 1;
    if (edit(sq, sw, max) <= max) return 0.5;
  }
  return 0;
}
const match1 = (qw: string, w: string) => (qw.length <= 2 || w.length <= 3 ? (qw === w ? 1 : 0) : wordMatch(qw, w));

const FAMS = Object.entries(LIB.fam).map(([id, f]) => ({ id, phrases: [...new Set([f.label, ...f.words].map(norm))].map((p) => p.split(" ")) }));
const ITEMS: Indexed[] = statics.map((it) => {
  const text = norm([it.name, it.why, it.fam.map(famLabel).join(" "), it.cat, CAT_WORDS[it.cat] || "", STAGE_WORDS[it.stage] || "", isWinner(it) ? "top winner winners best performing" : ""].join(" "));
  return { ...it, words: [...new Set(text.split(" "))], nameN: norm(it.name) };
});

// Which layout families the query talks about, strongest first
export function families(q: string) {
  const qs = norm(q).split(" ").filter(Boolean); if (!qs.length) return [];
  const out: { id: string; w: number }[] = [];
  for (const f of FAMS) {
    let best = 0;
    for (const p of f.phrases) {
      let s = 0, ok = true; // every word of the phrase must be in the query, in any order
      for (const pw of p) {
        let m = 0; for (const qw of qs) m = Math.max(m, match1(qw, pw));
        if (!m) { ok = false; break; }
        s += m;
      }
      if (ok) best = Math.max(best, (s / p.length) * (0.75 + 0.25 * Math.min(p.length, 3))); // longer phrases weigh more
    }
    if (best) out.push({ id: f.id, w: best });
  }
  return out.sort((a, b) => b.w - a.w);
}

export function search(q: string): { best: StaticAd[]; similar: StaticAd[]; fams: string[] } {
  const qs = norm(q).split(" ").filter(Boolean);
  if (!qs.length) return { best: [], similar: [], fams: [] };
  const fams = families(q), top = fams[0]?.w || 0;
  const strong = fams.filter((f) => f.w >= top * 0.85);
  const nearSet = new Set(strong.flatMap((f) => LIB.near[f.id] || []).filter((id) => !strong.some((f) => f.id === id)));
  const scored = ITEMS.map((it) => {
    let fs = 0, near = 0;
    for (const f of strong) if (it.fam.includes(f.id)) fs += 10 * f.w * (it.fam[0] === f.id ? 1.2 : 1);
    for (const id of nearSet) if (it.fam.includes(id)) near += 1;
    let ts = 0, hit = 0;
    for (const qw of qs) {
      let m = 0;
      for (const w of it.words) { m = Math.max(m, qw.length <= 2 ? (qw === w ? 1 : 0) : wordMatch(qw, w)); if (m === 1) break; }
      if (m) { hit++; ts += m; }
    }
    const all = hit === qs.length;
    const score = fs + ts * 2 + (all ? 3 : 0) + (it.nameN.includes(qs.join(" ")) ? 6 : 0) + (isWinner(it) ? 0.5 : 0);
    return { it, score, fs, near, all };
  });
  // With a layout match, list statics of that layout (plus exact name hits). Without one, fall back to word matches.
  const best = scored.filter((s) => (strong.length ? s.fs > 0 || (s.all && s.it.nameN.includes(qs.join(" "))) : s.all && s.score >= 4)).sort((a, b) => b.score - a.score);
  const ids = new Set(best.map((s) => s.it.id));
  const similar = fams.length ? scored.filter((s) => !ids.has(s.it.id) && s.near > 0).sort((a, b) => b.near - a.near || b.score - a.score) : [];
  const plain = ({ words, nameN, ...it }: Indexed) => { void words; void nameN; return it as StaticAd; };
  return { best: best.map((s) => plain(s.it)), similar: similar.map((s) => plain(s.it)), fams: strong.map((f) => f.id) };
}

// Statics built the same way as this one
export function similarTo(it: StaticAd, n = 8) {
  return statics.filter((x) => x.id !== it.id).map((x) => ({ x, s: x.fam.filter((f) => it.fam.includes(f)).length * 3 + (x.fam[0] === it.fam[0] ? 2 : 0) + (x.stage === it.stage ? 1 : 0) }))
    .filter((r) => r.s >= 3).sort((a, b) => b.s - a.s).slice(0, n).map((r) => r.x);
}

// A mixed browsing order: take turns across layouts so a shelf never shows ten of one kind; winners lead each layout
export const ORDER: StaticAd[] = (() => {
  const g: Record<string, StaticAd[]> = {};
  for (const it of statics) (g[it.fam[0]] ||= []).push(it);
  for (const k in g) g[k].sort((a, b) => Number(isWinner(b)) - Number(isWinner(a)));
  const keys = Object.keys(g).sort((a, b) => g[b].length - g[a].length), out: StaticAd[] = [];
  for (let i = 0; out.length < statics.length; i++) for (const k of keys) if (g[k][i]) out.push(g[k][i]);
  return out;
})();
