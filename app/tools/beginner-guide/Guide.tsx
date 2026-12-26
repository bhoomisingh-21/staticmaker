"use client";
// First month ads plan: a week-by-week Meta plan for one category, with a launch checklist.
import Link from "next/link";
import { useState } from "react";
import { Copy, Gate, NotResearched, Num, Seg, Sources, Steps, WhatYouGet, useDraft, useToolRun } from "@/components/tools/kit";
import type { GuideResult } from "@/lib/tools/types";

const NICHES = ["Skincare", "Haircare", "Fashion", "Jewellery", "Snacks", "Beverages", "Supplements", "Home & decor", "Pet care", "Fitness gear"];
const LEVELS = [{ id: "new", label: "Never" }, { id: "some", label: "A few times" }];

export default function Guide() {
  const { v: f, set } = useDraft("guide", { niche: "", budget: 30000, price: 799, level: "new" });
  const [asked, setAsked] = useState(""); // the category this plan was written for
  const [done, setDone] = useState<Record<number, boolean>>({});
  const steps = [`Searching what works for ${asked || "your category"} in India`, "Checking Meta's current setup advice", "Splitting your budget across 4 weeks", "Picking creatives to test first", "Writing your launch checklist"];
  const t = useToolRun<GuideResult>("beginner-guide", steps);
  const g = t.res, can = f.niche.trim().length >= 3;
  const list = (xs: string[]) => <ul>{xs.map((x) => <li key={x}>{x}</li>)}</ul>;

  return (
    <div className="hg gd-page">
      <form className="tl-panel hg-form gd-form" onSubmit={(e) => { e.preventDefault(); if (can) { setDone({}); setAsked(f.niche.trim()); t.run(f); } }}>
        <label className="tl-f"><span>Your category</span><input value={f.niche} maxLength={100} onChange={(e) => set("niche", e.target.value)} placeholder="e.g. Ayurvedic skincare" /></label>
        <div className="tl-chips">{NICHES.map((n) => <button type="button" key={n} aria-pressed={f.niche === n} onClick={() => set("niche", n)}>{n}</button>)}</div>
        <div className="rc-g">
          <Num label="Monthly ad budget" pre="₹" max={10000000} digits={0} value={f.budget} onChange={(x) => set("budget", x)} />
          <Num label="Product price" pre="₹" max={1000000} value={f.price} onChange={(x) => set("price", x)} />
        </div>
        <div className="tl-f"><span>Have you run Meta ads before?</span><Seg label="Have you run Meta ads before?" value={f.level} set={(x) => set("level", x)} items={LEVELS} /></div>
        <button className="tl-btn wide" type="submit" disabled={t.busy || !can}>{t.busy ? "Working…" : "Write my plan"}</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="beginner-guide" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !g && !t.needSignin && !t.err && <WhatYouGet items={[["The setup", "Objective, structure, audience and placements, in plain words."], ["4 weeks", "What to do, what to watch and how much to spend each week. The weeks add up to your budget."], ["5 creatives", "What to test first, and why."], ["Clear rules", "When to turn an ad off, when to spend more, and a launch checklist."]]} />}
        {g && (
          <>
            <NotResearched offline={g.offline} />
            <div className="tl-panel fd">
              <h2>{asked} on Meta<button type="button" className="kc" onClick={() => print()}>Print or save PDF</button></h2>
              <p>{g.summary}</p>
              <div className="cols">{!!g.works.length && <div><h3>What works</h3>{list(g.works)}</div>}{!!g.watchOuts.length && <div><h3>Watch out for</h3>{list(g.watchOuts)}</div>}</div>
            </div>
            <div className="tl-panel fd"><h2>Set it up</h2>
              <dl className="kv">{([["Objective", g.setup.objective], ["Structure", g.setup.structure], ["Budget split", g.setup.split], ["Audience", g.setup.audience], ["Placements", g.setup.placements]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </div>
            <div className="tl-panel fd"><h2>Week by week</h2>
              <ol className="wk">{g.weeks.map((w, i) => (
                <li key={i}>
                  <div><b>Week {i + 1}</b>{w.budget && <span>{w.budget}</span>}</div>
                  <div><h3>{w.title}</h3><p>{w.goal}</p>{list(w.actions)}{!!w.watch.length && <p className="tl-fine">Watch: {w.watch.join(". ")}</p>}</div>
                </li>))}</ol>
            </div>
            {!!g.creatives.length && <div className="tl-panel fd"><h2>Creatives to test first</h2>
              <dl className="kv">{g.creatives.map((c, i) => <div key={i}><dt>{c.format.replace(/[“”"]/g, "")}</dt><dd>{c.angle}<small>{c.why}</small>{c.template && <Link className="tl-link" href={`/make?t=${c.template}`}>Make it →</Link>}</dd></div>)}</dl></div>}
            <div className="cols pair">
              <div className="tl-panel fd"><h2>Turn it off when</h2>{list(g.kill)}</div>
              <div className="tl-panel fd"><h2>Spend more when</h2>{list(g.scale)}</div>
            </div>
            <div className="tl-panel fd"><h2>Mistakes to avoid</h2>{list(g.mistakes)}{!!g.compliance.length && <><h3>Ad rules for your category</h3>{list(g.compliance)}</>}</div>
            {!!g.checklist.length && <div className="tl-panel fd ck"><h2>Launch checklist<small>{Object.values(done).filter(Boolean).length} of {g.checklist.length} done</small><Copy text={g.checklist.map((x) => "☐ " + x).join("\n")} /></h2>
              <ul>{g.checklist.map((x, i) => <li key={x}><label><input type="checkbox" checked={!!done[i]} onChange={(e) => setDone((d) => ({ ...d, [i]: e.target.checked }))} /><span>{x}</span></label></li>)}</ul></div>}
            <Sources sources={g.sources} searches={g.searches} />
          </>
        )}
      </section>
    </div>
  );
}
