"use client";
// Ads guide for your niche: a researched first-month plan with a week-by-week timeline and a checklist.
import Link from "next/link";
import { useState } from "react";
import { Gate, Seg, Sources, Steps, useToolRun } from "@/components/tools/kit";
import type { GuideResult } from "@/lib/tools/types";

const NICHES = ["Skincare", "Haircare", "Fashion & apparel", "Jewellery", "Food & snacks", "Beverages", "Health supplements", "Home & decor", "Pet care", "Fitness gear"];
const LEVELS = [{ id: "new", label: "Never run ads" }, { id: "some", label: "Ran a few ads" }];

export default function Guide() {
  const [niche, setNiche] = useState("");
  const [budget, setBudget] = useState(30000);
  const [price, setPrice] = useState(799);
  const [level, setLevel] = useState("new");
  const [done, setDone] = useState<Record<number, boolean>>({});
  const steps = [`Searching what works for ${niche || "your niche"} ads in India`, "Checking Meta's current setup advice", "Splitting your budget across 4 weeks", "Picking creatives to test first", "Writing kill and scale rules", "Making your launch checklist"];
  const t = useToolRun<GuideResult>("beginner-guide", steps);
  const g = t.res;

  return (
    <div className="gd-page">
      <form className="tl-panel gd-form" onSubmit={(e) => { e.preventDefault(); setDone({}); if (niche.trim().length >= 3) t.run({ niche, budget, price, level }); }}>
        <div className="tl-f gd-niche"><span>Your category</span>
          <input value={niche} maxLength={100} onChange={(e) => setNiche(e.target.value)} placeholder="e.g. Ayurvedic skincare" />
          <div className="tl-chips">{NICHES.map((n) => <button type="button" key={n} className={niche === n ? "on" : ""} onClick={() => setNiche(n)}>{n}</button>)}</div>
        </div>
        <div className="gd-row">
          <label className="tl-f"><span>Monthly ad budget</span><span className="rc-in"><i>₹</i><input type="number" min={0} step={1000} value={budget || ""} onChange={(e) => setBudget(+e.target.value)} /></span></label>
          <label className="tl-f"><span>Product price</span><span className="rc-in"><i>₹</i><input type="number" min={0} value={price || ""} onChange={(e) => setPrice(+e.target.value)} /></span></label>
          <div className="tl-f"><span>Experience</span><Seg value={level} set={setLevel} items={LEVELS} /></div>
        </div>
        <button className="tl-btn" type="submit" disabled={t.busy || niche.trim().length < 3}>{t.busy ? "Researching…" : "🧭 Write my plan"}</button>
      </form>

      <section id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="beginner-guide" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {g && (
          <div className="gd">
            <nav className="gd-toc" aria-label="On this page">
              <b>Your plan</b>
              <a href="#gd-snap">Snapshot</a><a href="#gd-setup">Setup</a><a href="#gd-weeks">Week by week</a><a href="#gd-creatives">Creatives to test</a><a href="#gd-rules">Kill or scale</a><a href="#gd-mistakes">Mistakes to avoid</a><a href="#gd-check">Launch checklist</a>
              <button className="tl-ghost" onClick={() => print()}>🖨 Print or save as PDF</button>
            </nav>
            <div className="gd-body">
              <section id="gd-snap" className="tl-panel gd-snap">
                <p className="tl-hand">{niche} on Meta, right now</p>
                <p className="gd-sum">{g.summary}</p>
                <div className="hg-cols"><div><h4>✅ What works</h4><ul>{g.works.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h4>⚠️ Watch out for</h4><ul>{g.watchOuts.map((x) => <li key={x}>{x}</li>)}</ul></div></div>
              </section>
              <section id="gd-setup" className="tl-panel">
                <h2>⚙️ How to set it up</h2>
                <dl className="gd-dl">
                  <dt>Campaign objective</dt><dd>{g.setup.objective}</dd>
                  <dt>Structure</dt><dd>{g.setup.structure}</dd>
                  <dt>Budget split</dt><dd>{g.setup.split}</dd>
                  <dt>Audience</dt><dd>{g.setup.audience}</dd>
                  <dt>Placements</dt><dd>{g.setup.placements}</dd>
                </dl>
              </section>
              <section id="gd-weeks">
                <h2 className="gd-h2">🗓️ Week by week</h2>
                <ol className="gd-weeks">{g.weeks.map((w, i) => (
                  <li key={i} className="tl-panel">
                    <span className="gd-wk">Week {i + 1}</span>{w.budget && <span className="gd-bud">{w.budget}</span>}
                    <h3>{w.title}</h3><p className="gd-goal">{w.goal}</p>
                    <ul>{w.actions.map((x) => <li key={x}>{x}</li>)}</ul>
                    {!!w.watch.length && <p className="gd-watch"><b>Watch:</b> {w.watch.join(" · ")}</p>}
                  </li>))}</ol>
              </section>
              <section id="gd-creatives" className="tl-panel">
                <h2>🎨 5 creatives to test first</h2>
                <ol className="gd-cr">{g.creatives.map((c, i) => <li key={i}><div><b>{c.format}</b><span>{c.angle}</span><small>{c.why}</small></div>{c.template && <Link href={`/make?t=${c.template}`}>Make it →</Link>}</li>)}</ol>
              </section>
              <section id="gd-rules" className="gd-two">
                <div className="tl-panel gd-kill"><h2>✋ Turn it off when</h2><ul>{g.kill.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div className="tl-panel gd-scale"><h2>🚀 Spend more when</h2><ul>{g.scale.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </section>
              <section id="gd-mistakes" className="tl-panel">
                <h2>🙈 Mistakes to avoid</h2><ul>{g.mistakes.map((x) => <li key={x}>{x}</li>)}</ul>
                {!!g.compliance.length && <><h4>Ad rules for your category</h4><ul>{g.compliance.map((x) => <li key={x}>{x}</li>)}</ul></>}
              </section>
              <section id="gd-check" className="tl-panel gd-check">
                <h2>☑️ Launch checklist <small>{Object.values(done).filter(Boolean).length}/{g.checklist.length}</small></h2>
                <ul>{g.checklist.map((x, i) => <li key={x}><label><input type="checkbox" checked={!!done[i]} onChange={(e) => setDone((d) => ({ ...d, [i]: e.target.checked }))} /><span>{x}</span></label></li>)}</ul>
              </section>
              <Sources sources={g.sources} searches={g.searches} offline={g.offline} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
