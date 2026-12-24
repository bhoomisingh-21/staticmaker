"use client";
import { useState } from "react";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function Discount() {
  const [mrp, setMrp] = useState(899);
  const [sale, setSale] = useState(649);
  const [copied, setCopied] = useState("");
  const off = mrp > 0 && sale > 0 && sale < mrp ? Math.round(((mrp - sale) / mrp) * 100) : 0;
  const lines = off ? [`Flat ${off}% off`, `Save ${inr(mrp - sale)}`, `Now ${inr(sale)} (was ${inr(mrp)})`, `${inr(mrp - sale)} off, today only`, `Less than ${inr(Math.ceil(sale / 30))} a day`, `${off}% off. Your wallet says thanks.`] : [];
  const copy = (t: string) => navigator.clipboard?.writeText(t).then(() => { setCopied(t); setTimeout(() => setCopied(""), 1200); });
  return (
    <div className="tl-two">
      <section className="tl-panel">
        <label className="tl-f">MRP (₹)<input type="number" min={0} value={mrp || ""} onChange={(e) => setMrp(+e.target.value)} /></label>
        <label className="tl-f">Sale price (₹)<input type="number" min={0} value={sale || ""} onChange={(e) => setSale(+e.target.value)} /></label>
      </section>
      <section className="tl-panel">
        {off ? (
          <>
            <div className="tl-bignum"><b>{off}% off</b><span>They save {inr(mrp - sale)}</span></div>
            <ul className="tl-lines">{lines.map((l) => <li key={l}><span>{l}</span><button onClick={() => copy(l)}>{copied === l ? "Copied ✓" : "Copy"}</button></li>)}</ul>
          </>
        ) : <p className="tl-note">Enter a sale price lower than the MRP.</p>}
      </section>
    </div>
  );
}
