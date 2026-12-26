"use client";
// Creative strategy machine: product (and photo) + a mood → 3 full angles, one per funnel stage.
import Link from "next/link";
import { useState } from "react";
import { Copy, Gate, ImageDrop, LANGS, NotResearched, Seg, Sources, Steps, WhatYouGet, useDraft, useToolRun } from "@/components/tools/kit";
import { CM_MOODS, type CmAngle, type CmResult } from "@/lib/tools/types";

const STAGE: Record<string, string> = { tofu: "For strangers (TOFU)", mofu: "For people comparing (MOFU)", bofu: "For people ready to buy (BOFU)" };

export default function CreativeMachine() {
  const { v: f, set } = useDraft("creative", { product: "", mood: "quirky", audience: "", offer: "", lang: "en" });
  const [photo, setPhoto] = useState("");
  const mood = CM_MOODS.find((m) => m.id === f.mood) || CM_MOODS[0];
  const steps = ["Looking at your product", "Searching Google for your competitors", "Finding the gap", "Writing 3 angles", "Writing primary text and headlines", "Matching each angle to a format"];
  const t = useToolRun<CmResult>("creative-machine", steps);
  const can = f.product.trim().length >= 3 || !!photo;

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (can) t.run({ ...f, photo }); }}>
        <label className="tl-f"><span>What are you selling?</span>
          <textarea rows={3} maxLength={400} value={f.product} onChange={(e) => set("product", e.target.value)} placeholder="e.g. Cherry Pop: fizzy cherry soda, no added sugar, ₹60 a can" />
        </label>
        <ImageDrop value={photo} onChange={setPhoto} label="Product photo (optional)" hint="So it can see your packaging" />
        <div className="tl-f"><span>Mood</span>
          <div className="tl-chips">{CM_MOODS.map((m) => <button type="button" key={m.id} aria-pressed={f.mood === m.id} onClick={() => set("mood", m.id)}>{m.label}</button>)}</div>
          <small className="hint">{mood.line}</small>
        </div>
        <label className="tl-f"><span>Who is it for? <small>optional</small></span><input value={f.audience} maxLength={200} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. young office workers" /></label>
        <label className="tl-f"><span>Price or offer <small>optional</small></span><input value={f.offer} maxLength={120} onChange={(e) => set("offer", e.target.value)} placeholder="e.g. Pack of 6 for ₹299" /></label>
        <div className="tl-f"><span>Language</span><Seg label="Language" value={f.lang} set={(x) => set("lang", x)} items={LANGS} /></div>
        <button className="tl-btn wide" type="submit" disabled={t.busy || !can}>{t.busy ? "Working…" : "Write 3 angles"}</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="creative-machine" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !t.res && !t.needSignin && !t.err && <WhatYouGet items={[["3 angles", "One for each stage: strangers, people comparing, people ready to buy."], ["All the words", "3 hooks, short and long primary text, 3 headlines, a description and a button for each."], ["The picture", "What the ad should show, and the burrow format to make it with."]]} />}
        {t.res && (
          <>
            <NotResearched offline={t.res.offline} />
            <div className="tl-panel fd">
              <h2>{t.res.offline ? "Starting point" : "What it found"}</h2>
              {t.res.understood && <p>{t.res.understood}</p>}
              {t.res.gap && <p className="fd-gap"><b>Your gap</b>{t.res.gap}</p>}
              {!!t.res.competitors.length && <dl className="kv">{t.res.competitors.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.angle}</dd></div>)}</dl>}
            </div>
            {t.res.angles.map((a, i) => <Angle key={a.name + i} a={a} n={i + 1} />)}
            <Sources sources={t.res.sources} searches={t.res.searches} />
          </>
        )}
      </section>
    </div>
  );
}

function Angle({ a, n }: { a: CmAngle; n: number }) {
  const [long, setLong] = useState(!a.primaryShort);
  const text = long ? a.primaryLong : a.primaryShort;
  const all = [`ANGLE ${n}: ${a.name}`, a.insight, "", "Hooks:", ...a.hooks.map((h) => "- " + h), "", "Primary text (short):", a.primaryShort, "", "Primary text (long):", a.primaryLong, "", "Headlines:", ...a.headlines.map((h) => "- " + h), "", `Description: ${a.description}`, `Button: ${a.cta}`, "", `Visual: ${a.visual}`].join("\n");
  return (
    <article className="tl-panel an">
      <header><div><span>{STAGE[a.stage]}</span><h2>{a.name}</h2><p>{a.insight}</p></div><Copy text={all} label="Copy angle" /></header>
      <h3>Hooks</h3><ul className="ls">{a.hooks.map((h) => <li key={h}><span>{h}</span><Copy text={h} /></li>)}</ul>
      {(a.primaryShort || a.primaryLong) && <>
        <h3>Primary text {a.primaryShort && a.primaryLong && <Seg label="Length" value={long ? "l" : "s"} set={(x) => setLong(x === "l")} items={[{ id: "s", label: "Short" }, { id: "l", label: "Long" }]} />}</h3>
        <div className="an-p"><p>{text}</p><Copy text={text} /></div></>}
      {!!a.headlines.length && <><h3>Headlines</h3><ul className="ls">{a.headlines.map((h) => <li key={h}><span>{h}</span><Copy text={h} /></li>)}</ul></>}
      <dl className="kv">
        {a.description && <div><dt>Description</dt><dd>{a.description}</dd></div>}
        <div><dt>Button</dt><dd>{a.cta}</dd></div>
        {a.visual && <div><dt>What the ad shows</dt><dd>{a.visual}</dd></div>}
      </dl>
      {a.format && <Link className="tl-link" href={`/make?t=${a.format}&hook=${encodeURIComponent(a.hooks[0] || "")}`}>Make it as “{a.formatName.replace(/[“”"]/g, "")}” →</Link>}
    </article>
  );
}
