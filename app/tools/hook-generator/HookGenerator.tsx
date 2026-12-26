"use client";
// The hook generator: a short form, the research progress, then "what we found" and 12 hooks by style.
import Link from "next/link";
import { useMemo, useState } from "react";
import { Copy, Gate, LANGS, NotResearched, Seg, Sources, Steps, WhatYouGet, useDraft, useToolRun } from "@/components/tools/kit";
import { MOODS, STYLES, type HookResult } from "@/lib/tools/hooks";

const EXAMPLE = { product: "Cherry Pop: a fizzy cherry soda with no added sugar, ₹60 a can, made in Pune", audience: "College students and young office workers who want a fun drink without the sugar crash", offer: "Pack of 6 for ₹299, free delivery" };
const PLATFORMS = [{ id: "feed", label: "Feed" }, { id: "reels", label: "Reels & Stories" }, { id: "any", label: "Both" }];

export default function HookGenerator() {
  const { v: f, set, setAll } = useDraft("hooks", { product: "", audience: "", offer: "", platform: "feed", moods: ["quirky"] as string[], lang: "en" });
  const [tab, setTab] = useState("all");
  const steps = ["Searching Google for brands like yours", "Looking for what buyers say", "Spotting what every competitor already says", "Finding the gap", "Writing 12 hooks", "Checking them against Meta's ad rules"];
  const t = useToolRun<HookResult>("hooks", steps);
  const res = t.res, can = f.product.trim().length >= 3;
  const toggleMood = (id: string) => set("moods", f.moods.includes(id) ? f.moods.filter((x) => x !== id) : [...f.moods, id].slice(-2));
  const styles = useMemo(() => (res ? [...new Set(res.hooks.map((h) => h.style))] : []), [res]);
  const shown = res ? res.hooks.filter((h) => tab === "all" || (tab === "pick" ? h.pick : h.style === tab)) : [];

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (can) { setTab("all"); t.run(f); } }}>
        <label className="tl-f"><span>What are you selling?</span>
          <textarea rows={3} maxLength={300} value={f.product} onChange={(e) => set("product", e.target.value)} placeholder="e.g. Fizzy cherry soda, no added sugar, ₹60 a can" />
        </label>
        <label className="tl-f"><span>Who is it for? <small>optional</small></span>
          <input value={f.audience} maxLength={200} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. college students" />
        </label>
        <label className="tl-f"><span>Price or offer <small>optional</small></span>
          <input value={f.offer} maxLength={120} onChange={(e) => set("offer", e.target.value)} placeholder="e.g. Pack of 6 for ₹299" />
        </label>
        <div className="tl-f"><span>Mood <small>up to 2</small></span>
          <div className="tl-chips">{MOODS.map((m) => <button type="button" key={m.id} aria-pressed={f.moods.includes(m.id)} onClick={() => toggleMood(m.id)}>{m.label}</button>)}</div>
        </div>
        <div className="tl-f"><span>Where it runs</span><Seg label="Where it runs" value={f.platform} set={(x) => set("platform", x)} items={PLATFORMS} /></div>
        <div className="tl-f"><span>Language</span><Seg label="Language" value={f.lang} set={(x) => set("lang", x)} items={LANGS} /></div>
        <button className="tl-btn wide" type="submit" disabled={t.busy || !can}>{t.busy ? "Working…" : "Write my hooks"}</button>
        <button type="button" className="tl-ghost" onClick={() => setAll((o) => ({ ...o, ...EXAMPLE }))}>Fill in an example</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="hook-generator" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !res && !t.needSignin && !t.err && <WhatYouGet items={[["What rivals say", "The brands selling the same thing, and the promise each one pushes."], ["Your gap", "What buyers care about that nobody is saying."], ["12 hooks", "In up to 7 styles, with why each works. Only prices and claims you typed, or facts with a source."]]} />}

        {res && (
          <>
            <NotResearched offline={res.offline} />
            <Found r={res} />
            <div className="fl" role="group" aria-label="Filter hooks">
              <button aria-pressed={tab === "all"} onClick={() => setTab("all")}>All {res.hooks.length}</button>
              {res.hooks.some((h) => h.pick) && <button aria-pressed={tab === "pick"} onClick={() => setTab("pick")}>Best {res.hooks.filter((h) => h.pick).length}</button>}
              {styles.map((s) => <button key={s} aria-pressed={tab === s} onClick={() => setTab(s)}>{STYLES[s].label}</button>)}
              <Copy text={shown.map((h) => h.text).join("\n")} label={tab === "all" ? "Copy all" : "Copy these"} />
            </div>
            <ul className="hk">
              {shown.map((h) => {
                const fact = h.fact !== null && h.fact !== undefined ? res.research.facts[h.fact] : null;
                return (
                  <li key={h.text}>
                    <span className="hk-s">{STYLES[h.style].label}{h.pick && <b>Best</b>}</span>
                    <div>
                      <p className="hk-t">{h.text}</p>
                      <p className="hk-w">{h.why}</p>
                      {fact && <p className="hk-w">Fact: {fact.fact} ({fact.source})</p>}
                      {h.risk && <p className="hk-r">Check before you run it: {h.risk}</p>}
                    </div>
                    <span className="hk-a"><Copy text={h.text} /><Link href={`/make?hook=${encodeURIComponent(h.text)}`}>Make the ad</Link></span>
                  </li>
                );
              })}
            </ul>
            <Sources sources={res.sources} searches={res.searches} />
          </>
        )}
      </section>
    </div>
  );
}

function Found({ r }: { r: HookResult }) {
  const x = r.research;
  return (
    <div className="tl-panel fd">
      <h2>{r.offline ? "Starting point" : "What it found"}{x.category && <small>{x.category}</small>}</h2>
      {x.gap && <p className="fd-gap"><b>Your gap</b>{x.gap}</p>}
      {!!x.competitors.length && <dl className="kv">{x.competitors.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.angle}</dd></div>)}</dl>}
      <div className="cols">
        {!!x.buyerWords.length && <div><h3>{r.offline ? "How buyers might put it" : "How buyers put it"}</h3><ul>{x.buyerWords.map((w) => <li key={w}>“{w.replace(/^["“”]+|["“”]+$/g, "")}”</li>)}</ul></div>}
        {!!x.cliches.length && <div><h3>Everyone says this, so skip it</h3><ul>{x.cliches.map((w) => <li key={w}>{w}</li>)}</ul></div>}
      </div>
    </div>
  );
}
