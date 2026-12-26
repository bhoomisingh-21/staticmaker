"use client";
// Target audience generator: buyer segments, one tab per segment.
import Link from "next/link";
import { useState } from "react";
import { Copy, Gate, NotResearched, Seg, Sources, Steps, WhatYouGet, useDraft, useToolRun } from "@/components/tools/kit";
import type { AudienceResult, Segment } from "@/lib/tools/types";

const WHERE = [{ id: "own site", label: "My website" }, { id: "Amazon / Flipkart", label: "Marketplaces" }, { id: "website and marketplaces", label: "Both" }];
const SIZE: Record<string, string> = { niche: "Small but keen", medium: "Medium", broad: "Lots of people" };

export default function AudienceGen() {
  const { v: f, set, setAll } = useDraft("audience", { product: "", price: "", where: "own site", notes: "" });
  const [tab, setTab] = useState(0);
  const steps = ["Searching Google for products like yours", "Looking for reviews and discussions", "Checking who competitors speak to", "Grouping buyers", "Picking Meta interests to test"];
  const t = useToolRun<AudienceResult>("audience-generator", steps);
  const can = f.product.trim().length >= 3, r = t.res;

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (can) { setTab(0); t.run(f); } }}>
        <label className="tl-f"><span>What are you selling?</span><textarea rows={3} maxLength={400} value={f.product} onChange={(e) => set("product", e.target.value)} placeholder="e.g. Sulphate-free onion hair oil for hair fall, 200 ml" /></label>
        <label className="tl-f"><span>Price <small>optional</small></span><input value={f.price} maxLength={60} onChange={(e) => set("price", e.target.value)} placeholder="e.g. ₹499" /></label>
        <div className="tl-f"><span>Where do you sell?</span><Seg label="Where do you sell?" value={f.where} set={(x) => set("where", x)} items={WHERE} /></div>
        <label className="tl-f"><span>Anything else? <small>optional</small></span><input value={f.notes} maxLength={200} onChange={(e) => set("notes", e.target.value)} placeholder="e.g. our buyers are mostly women 25–35" /></label>
        <button className="tl-btn wide" type="submit" disabled={t.busy || !can}>{t.busy ? "Working…" : "Find my buyers"}</button>
        <button type="button" className="tl-ghost" onClick={() => setAll((o) => ({ ...o, product: "Sulphate-free onion hair oil for hair fall, 200 ml", price: "₹499" }))}>Fill in an example</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="audience-generator" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !r && !t.needSignin && !t.err && <WhatYouGet items={[["4 kinds of buyers", "Different reasons to buy, including one group most brands miss."], ["How they think", "What bothers them, when they need it, why they'd say no."], ["A Meta setup for each", "Age, gender, places and interests to test, plus an angle and a hook."]]} />}
        {r && (
          <>
            <NotResearched offline={r.offline} />
            <Tabs items={r.segments.map((s) => [s.name, SIZE[s.size]])} at={tab} set={setTab} />
            {r.segments[tab] && <Card s={r.segments[tab]} offline={r.offline} />}
            <div className="cols pair">
              {!!r.avoid.length && <div className="tl-panel fd"><h2>Not worth your money</h2><ul>{r.avoid.map((x) => <li key={x}>{x}</li>)}</ul></div>}
              {!!r.competitors.length && <div className="tl-panel fd"><h2>Who competitors target</h2><dl className="kv one">{r.competitors.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.targets}</dd></div>)}</dl></div>}
            </div>
            <Sources sources={r.sources} searches={r.searches} />
          </>
        )}
      </section>
    </div>
  );
}

export function Tabs({ items, at, set }: { items: string[][]; at: number; set: (i: number) => void }) {
  return <div className="tb" role="group" aria-label="Buyers">{items.map(([a, b], i) => <button key={i} aria-pressed={at === i} onClick={() => set(i)}><b>{a}</b><small>{b}</small></button>)}</div>;
}

function Card({ s, offline }: { s: Segment; offline?: boolean }) {
  const box = (title: string, items: string[]) => (items.length ? <div><h3>{title}</h3><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></div> : null);
  return (
    <article className="tl-panel fd">
      <h2>{s.name}</h2>
      <p>{s.who}</p>
      {s.why && <p className="tl-fine">Why this group: {s.why}</p>}
      {s.angle && <p className="fd-gap"><b>The angle that wins them</b>{s.angle}</p>}
      {s.hook && <div className="hook"><p>“{s.hook}”</p><Copy text={s.hook} /><Link className="tl-link" href={`/make?${s.format ? `t=${s.format}&` : ""}hook=${encodeURIComponent(s.hook)}`}>{s.formatName ? `Make it as “${s.formatName.replace(/[“”"]/g, "")}”` : "Make the ad"} →</Link></div>}
      <h3>Meta setup to start with</h3>
      <dl className="kv">
        <div><dt>Age</dt><dd>{s.setup?.age || "18–65+"}</dd></div>
        <div><dt>Gender</dt><dd>{s.setup?.gender || "All"}</dd></div>
        <div><dt>Places</dt><dd>{s.setup?.places || "All India"}</dd></div>
        {!!s.interests.length && <div><dt>Interests</dt><dd>{s.interests.join(", ")}<small>Check each one exists in Ads Manager. On a new account, broad targeting often does better.</small></dd></div>}
      </dl>
      <div className="cols">
        {box("What bothers them", s.pains)}
        {box("What they want", s.desires)}
        {box("When they need it", s.moments)}
        {box("Why they'd say no", s.objections)}
        {box(offline ? "How they might put it" : "How they put it", s.words.map((w) => `“${w.replace(/^["“”]+|["“”]+$/g, "")}”`))}
        {box("Where to find them", s.hangouts)}
      </div>
    </article>
  );
}
