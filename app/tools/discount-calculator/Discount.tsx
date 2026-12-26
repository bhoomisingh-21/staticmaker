"use client";
// MRP and sale price (or % off) → offer lines that are true (rules in lib/tools/discount.ts)
import { Copy, Num, useDraft } from "@/components/tools/kit";
import { inr, offer, type Offer } from "@/lib/tools/discount";

export default function Discount() {
  const { v: o, set } = useDraft<Offer>("discount", { mrp: 899, sale: 649, days: 0, code: "" });
  const r = offer(o);
  return (
    <div className="hg">
      <div className="tl-panel hg-form">
        <Num label="MRP" pre="₹" value={o.mrp} onChange={(x) => set("mrp", x)} />
        <Num label="Sale price" pre="₹" value={o.sale} onChange={(x) => set("sale", x)} />
        <Num label="Or type the discount" suf="% off" max={99} digits={1} value={r.ok ? r.exact : 0} onChange={(p) => set("sale", Math.max(1, Math.floor(o.mrp * (1 - p / 100) + 1e-6)))} help="Changes the sale price for you" />
        <hr />
        <label className="tl-f"><span>Coupon code <small>optional</small></span><input value={o.code} maxLength={20} onChange={(e) => set("code", e.target.value.toUpperCase().replace(/\s/g, ""))} placeholder="e.g. DIWALI" /></label>
        <Num label="How many days one pack lasts" suf="days" max={730} digits={0} value={o.days} onChange={(x) => set("days", x)} help="Optional. Adds “less than ₹X a day” lines." />
      </div>
      <section className="tl-panel hero-in" aria-live="polite">
        {r.ok ? (
          <>
            <div className="rc-top">
              <div><span>They pay</span><b>{inr(o.sale)}</b><small>MRP {inr(o.mrp)}</small></div>
              <div><span>They save</span><b>{inr(r.save)}</b><small>{r.off >= 1 ? `${r.off}% off` : "under 1% off"}{r.exact - r.off > 0.005 && r.off >= 1 ? ` (${+r.exact.toFixed(2)}% exactly, rounded down so the ad stays true)` : ""}</small></div>
            </div>
            <p className="rc-goal">{r.best === "percent" ? <>Lead with <b>{r.off}% off</b>. It's the bigger number here.</> : <>Lead with <b>{inr(r.save)} off</b>. It's the bigger number here.</>}</p>
            {r.groups.map((g) => <div key={g.title} className="ls-g"><h3>{g.title}</h3><ul className="ls">{g.lines.map((l) => <li key={l}><span>{l}</span><Copy text={l} /></li>)}</ul></div>)}
          </>
        ) : <p>{o.mrp > 0 && o.sale >= o.mrp ? "The sale price needs to be lower than the MRP." : "Enter your MRP and sale price to see the lines."}</p>}
      </section>
    </div>
  );
}
