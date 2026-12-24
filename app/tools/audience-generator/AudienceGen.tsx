"use client";
// Target audience generator: researched buyer segments, one tab per segment.
import Link from "next/link";
import { useState } from "react";
import { Copy, Gate, Seg, Sources, Steps, useToolRun } from "@/components/tools/kit";
import type { AudienceResult, Segment } from "@/lib/tools/types";

const WHERE = [{ id: "own site", label: "My website" }, { id: "Amazon / Flipkart", label: "Marketplaces" }, { id: "website and marketplaces", label: "Both" }];
const SIZE: Record<string, string> = { niche: "Niche · small but keen", medium: "Medium", broad: "Broad · lots of people" };
const TINTS = ["#FFC2E2", "#CFEFFF", "#E6FF8A", "#FFE07A"];

export default function AudienceGen() {
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [where, setWhere] = useState("own site");
  const [notes, setNotes] = useState("");
  const [tab, setTab] = useState(0);
  const steps = ["Searching Google for products like yours", "Reading Amazon, Nykaa and Flipkart reviews", "Reading Reddit and Quora threads", "Checking who competitors' ads speak to", "Grouping buyers into segments", "Picking Meta interests to test"];
  const t = useToolRun<AudienceResult>("audience-generator", steps);

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); setTab(0); if (product.trim().length >= 3) t.run({ product, price, where, notes }); }}>
        <label className="tl-f"><span>What are you selling?</span><textarea rows={3} maxLength={400} value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. Sulphate-free onion hair oil for hair fall, 200 ml" /></label>
        <label className="tl-f"><span>Price <small>optional</small></span><input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. ₹499" /></label>
        <div className="tl-f"><span>Where do you sell?</span><Seg value={where} set={setWhere} items={WHERE} /></div>
        <label className="tl-f"><span>Anything else? <small>optional</small></span><input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. our buyers are mostly women 25–35" /></label>
        <button className="tl-btn wide" type="submit" disabled={t.busy || product.trim().length < 3}>{t.busy ? "Researching…" : "🎯 Find my buyers"}</button>
        <button type="button" className="tl-ghost" onClick={() => { setProduct("Sulphate-free onion hair oil for hair fall, 200 ml"); setPrice("₹499"); }}>Fill in an example</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="audience-generator" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !t.res && !t.needSignin && !t.err && (
          <div className="tl-panel hg-empty">
            <p className="tl-hand">what you get</p>
            <ol className="hg-how">
              <li><b>4 different buyer segments,</b> including one most brands miss, with why each one exists.</li>
              <li><b>Their pains, moments and objections,</b> plus the exact words they use in reviews.</li>
              <li><b>A Meta setup for each:</b> age, gender, places and interests, plus the angle, a hook and the ad format that suits them.</li>
            </ol>
          </div>
        )}
        {t.res && (
          <>
            <div className="au-tabs" role="tablist">
              {t.res.segments.map((s, i) => <button key={s.name} role="tab" aria-selected={tab === i} className={tab === i ? "on" : ""} style={{ ["--c" as string]: TINTS[i % 4] }} onClick={() => setTab(i)}><i>{s.emoji}</i><span><b>{s.name}</b><small>{SIZE[s.size]}</small></span></button>)}
            </div>
            {t.res.segments[tab] && <Seg1 s={t.res.segments[tab]} tint={TINTS[tab % 4]} />}
            <div className="au-foot">
              {!!t.res.avoid.length && <div className="tl-panel"><h3>🚫 Don't waste money on</h3><ul className="au-ul">{t.res.avoid.map((x) => <li key={x}>{x}</li>)}</ul></div>}
              {!!t.res.competitors.length && <div className="tl-panel"><h3>👀 Who competitors target</h3><ul className="au-ul">{t.res.competitors.map((c) => <li key={c.name}><b>{c.name}:</b> {c.targets}</li>)}</ul></div>}
            </div>
            <Sources sources={t.res.sources} searches={t.res.searches} offline={t.res.offline} />
          </>
        )}
      </section>
    </div>
  );
}

function Seg1({ s, tint }: { s: Segment; tint: string }) {
  const box = (title: string, items: string[], cls = "") => items.length ? <div className={"au-box " + cls}><h4>{title}</h4><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></div> : null;
  return (
    <article className="tl-panel au-seg">
      <header className="au-head" style={{ background: tint }}>
        <span className="au-emoji">{s.emoji}</span>
        <div><h3>{s.name}</h3><p>{s.who}</p>{s.why && <p className="au-why">🔎 {s.why}</p>}</div>
      </header>
      {s.setup && (s.setup.age || s.setup.places) && <div className="au-setup"><b>Meta setup to start with</b><span>👥 {s.setup.age || "18-65+"}</span><span>⚧ {s.setup.gender || "All"}</span><span>📍 {s.setup.places || "All India"}</span></div>}
      <div className="au-grid">
        {box("😣 Pains", s.pains)}
        {box("🌈 What they want", s.desires)}
        {box("⏰ Moments they need it", s.moments)}
        {box("🙅 Why they'd say no", s.objections)}
      </div>
      {!!s.words.length && <div className="au-words"><h4>💬 In their own words</h4><div>{s.words.map((w) => <q key={w}>{w}</q>)}</div></div>}
      <div className="au-grid two">
        {box("📱 Where they hang out", s.hangouts)}
        {!!s.interests.length && <div className="au-box"><h4>🎯 Meta interests to test</h4><div className="au-chips">{s.interests.map((x) => <span key={x}>{x}</span>)}</div><small>Check each one exists in Ads Manager. With a new account, broad targeting often beats interests.</small></div>}
      </div>
      <div className="hg-gap"><b>The angle that wins them</b><p>{s.angle}</p></div>
      {s.hook && <div className="au-hook"><span>“{s.hook}”</span><Copy text={s.hook} /><Link href={s.format ? `/make?t=${s.format}` : `/make?hook=${encodeURIComponent(s.hook)}`}>{s.formatName ? `Make it as a “${s.formatName.replace(/[“”"]/g, "")}” →` : "Make an ad →"}</Link></div>}
    </article>
  );
}
