// The AI writes the weekly budgets, but it can't be trusted to add. Keep its split, then scale it so the
// four weeks add up to exactly what the person typed.
export function fitWeeks(texts: string[], total: number): string[] {
  if (!(total > 0) || !texts.length) return texts;
  const nums = texts.map((t) => { const m = /(\d[\d,]*(?:\.\d+)?)\s*(k|lakh|l)?\b/i.exec(t); if (!m) return 0; const u = (m[2] || "").toLowerCase(); return +m[1].replace(/,/g, "") * (u === "k" ? 1e3 : u ? 1e5 : 1); });
  const w = nums.every((n) => n > 0) ? nums : texts.map(() => 1), sum = w.reduce((a, b) => a + b, 0);
  const step = total >= 4000 ? 100 : 1, out = w.map((n) => Math.round((n / sum) * total / step) * step);
  out[out.length - 1] += total - out.reduce((a, b) => a + b, 0);
  return out.map((n) => "₹" + Math.round(n).toLocaleString("en-IN"));
}
