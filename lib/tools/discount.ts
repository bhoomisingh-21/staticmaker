// Offer lines from an MRP and a sale price. Percentages are rounded DOWN: 27.8% off is "27% off",
// because "28% off" would promise more than the customer gets.
export type Offer = { mrp: number; sale: number; days: number; code: string };
export const inr = (n: number) => (n < 0 ? "−" : "") + "₹" + Math.abs(Math.round(n)).toLocaleString("en-IN");
const money = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function offer(o: Offer) {
  const ok = o.mrp > 0 && o.sale > 0 && o.sale < o.mrp;
  const exact = ok ? ((o.mrp - o.sale) / o.mrp) * 100 : 0, off = Math.floor(exact + 1e-9), save = o.mrp - o.sale;
  if (!ok) return { ok, exact, off, save: 0, best: "", groups: [] as { title: string; lines: string[] }[] };
  const code = o.code.trim().toUpperCase();
  const p = off >= 1 ? `${off}% off` : `${money(save)} off`;
  const groups = [
    { title: "Headlines", lines: [`Flat ${p}`, `Save ${money(save)}`, `Now ${money(o.sale)}. Was ${money(o.mrp)}.`, `${money(o.sale)} instead of ${money(o.mrp)}`] },
    { title: "Hinglish", lines: [`Ab sirf ${money(o.sale)} mein`, `${money(o.mrp)} ka product, sirf ${money(o.sale)}`, `Seedha ${money(save)} ki bachat`] },
  ];
  if (code) groups.push({ title: "With your code", lines: [`Use ${code} for ${p}`, `${code} lagao, ${money(save)} bachao`] });
  if (o.days > 0) groups.push({ title: "Cost per day", lines: [`Less than ${money(Math.floor(o.sale / o.days) + 1)} a day`, `${o.days} days for ${money(o.sale)}`] });
  // Lead with whichever number is bigger
  return { ok, exact, off, save, best: off > save ? "percent" : "rupees", groups };
}
