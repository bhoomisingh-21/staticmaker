"use client";
// Free tools, no sign-in: hook ideas, discount maths and Meta ad sizes. Everything runs in the browser.
import Link from "next/link";
import { useMemo, useState } from "react";

const HOOKS = [
  "Stop scrolling if {pain}.",
  "POV: you finally found {product} that {benefit}.",
  "Before {product}: {pain}. After: not anymore.",
  "Nobody told me there was {product} that {benefit}.",
  "Red flag: {pain}. Green flag: {product}.",
  "My {product} vs. the one you're using.",
  "If {pain}, this is your sign.",
  "Plot twist: {product} that {benefit}.",
  "The {product} that made my friends ask “link?”",
  "Rating {product} after 30 days, honestly.",
  "Bas ek {product}, aur {pain} khatam.",
  "Mummy approved. Gen Z obsessed. {product}.",
];

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function Tools() {
  const [product, setProduct] = useState("cherry soda");
  const [pain, setPain] = useState("your 4pm drink crashes you");
  const [benefit, setBenefit] = useState("doesn't crash you at 4pm");
  const [seed, setSeed] = useState(0);
  const hooks = useMemo(() => {
    const list = HOOKS.map((h) => h.replace(/\{product\}/g, product || "your product").replace(/\{pain\}/g, pain || "the problem").replace(/\{benefit\}/g, benefit || "does what it promises"));
    const start = seed % list.length;
    return [...list.slice(start), ...list.slice(0, start)].slice(0, 8);
  }, [product, pain, benefit, seed]);
  const [copied, setCopied] = useState(-1);
  const copy = (t: string, i: number) => { navigator.clipboard?.writeText(t).then(() => { setCopied(i); setTimeout(() => setCopied(-1), 1200); }); };

  const [mrp, setMrp] = useState(899);
  const [sale, setSale] = useState(649);
  const off = mrp > 0 && sale > 0 && sale < mrp ? Math.round(((mrp - sale) / mrp) * 100) : 0;
  const lines = off ? [`Flat ${off}% off`, `Save ${inr(mrp - sale)}`, `Now ${inr(sale)} (was ${inr(mrp)})`, `${inr(mrp - sale)} off, today only`, `Less than ${inr(Math.ceil(sale / 30))} a day`] : [];

  return (
    <main className="tl">
      <header className="tl-top">
        <Link href="/" className="tl-logo"><img src="/burrow-mark.svg" alt="" width={34} height={34} />burrow</Link>
        <Link href="/make" className="tl-btn">Make a full ad →</Link>
      </header>

      <section className="tl-hero">
        <p className="tl-tag">free tools · no sign-in</p>
        <h1>Free tools for <em>scroll-stopping</em> ads.</h1>
        <p>Hooks, discount lines and the right sizes. Copy what you like, or turn it into a full ad in burrow.</p>
        <nav className="tl-jump"><a href="#hooks">🪝 Hook generator</a><a href="#discount">🏷️ Discount calculator</a><a href="#sizes">📐 Meta ad sizes</a></nav>
      </section>

      <section className="tl-card pink" id="hooks">
        <h2>🪝 Hook generator</h2>
        <p className="tl-sub">Fill three blanks, get first lines that make people stop.</p>
        <div className="tl-form">
          <label>Your product<input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="cherry soda" /></label>
          <label>The problem it solves<input value={pain} onChange={(e) => setPain(e.target.value)} placeholder="your 4pm drink crashes you" /></label>
          <label>What it does better<input value={benefit} onChange={(e) => setBenefit(e.target.value)} placeholder="doesn't crash you at 4pm" /></label>
        </div>
        <ul className="tl-list">{hooks.map((h, i) => <li key={h}><span>{h}</span><button onClick={() => copy(h, i)}>{copied === i ? "Copied ✓" : "Copy"}</button></li>)}</ul>
        <button className="tl-more" onClick={() => setSeed((s) => s + 3)}>🔀 Shuffle hooks</button>
      </section>

      <section className="tl-card sun" id="discount">
        <h2>🏷️ Discount calculator</h2>
        <p className="tl-sub">Your MRP and sale price, turned into offer lines for your ad.</p>
        <div className="tl-form two">
          <label>MRP (₹)<input type="number" min={0} value={mrp || ""} onChange={(e) => setMrp(+e.target.value)} /></label>
          <label>Sale price (₹)<input type="number" min={0} value={sale || ""} onChange={(e) => setSale(+e.target.value)} /></label>
        </div>
        {off ? (
          <>
            <div className="tl-big"><b>{off}% off</b><span>They save {inr(mrp - sale)}</span></div>
            <ul className="tl-list">{lines.map((l, i) => <li key={l}><span>{l}</span><button onClick={() => copy(l, 100 + i)}>{copied === 100 + i ? "Copied ✓" : "Copy"}</button></li>)}</ul>
          </>
        ) : <p className="tl-note">Enter a sale price lower than the MRP.</p>}
      </section>

      <section className="tl-card lime" id="sizes">
        <h2>📐 Meta ad sizes</h2>
        <p className="tl-sub">The three sizes burrow makes for every ad, and where to keep your words.</p>
        <div className="tl-sizes">
          <div><i style={{ aspectRatio: "1/1" }} /><b>Square 1:1</b><span>1080 × 1080 px</span><small>Feed posts</small></div>
          <div><i style={{ aspectRatio: "4/5" }} /><b>Portrait 4:5</b><span>1080 × 1350 px</span><small>Feed, takes more of the screen</small></div>
          <div><i className="tall" style={{ aspectRatio: "9/16" }} /><b>Story 9:16</b><span>1080 × 1920 px</span><small>Stories and Reels. burrow keeps words about 230 px from the top and 320 px from the bottom, clear of the buttons.</small></div>
        </div>
      </section>

      <section className="tl-cta">
        <h2>Want the whole ad, not just the words?</h2>
        <Link href="/make" className="tl-btn big">Make my first ad →</Link>
      </section>
      <footer className="tl-foot"><Link href="/">Home</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms</Link><Link href="/contact">Contact</Link><span>© 2026 burrow</span></footer>
    </main>
  );
}
