"use client";
// Creative strategy machine: product (and photo) + a mood → 3 full angles, one per funnel stage.
import Link from "next/link";
import { useState } from "react";
import { Copy, Gate, ImageDrop, LANGS, Seg, Sources, Steps, useToolRun } from "@/components/tools/kit";
import { CM_MOODS, type CmAngle, type CmResult } from "@/lib/tools/types";

const STAGE: Record<string, { label: string; color: string }> = {
  tofu: { label: "TOFU · strangers", color: "#FF8CC6" },
  mofu: { label: "MOFU · considering", color: "#FFC21A" },
  bofu: { label: "BOFU · ready to buy", color: "#D7FF3A" },
};

export default function CreativeMachine() {
  const [product, setProduct] = useState("");
  const [photo, setPhoto] = useState("");
  const [mood, setMood] = useState<string>("quirky");
  const [audience, setAudience] = useState("");
  const [offer, setOffer] = useState("");
  const [lang, setLang] = useState("en");
  const steps = ["Looking at your product", "Searching Google for your competitors", "Finding the gap nobody fills", `Writing 3 ${CM_MOODS.find((m) => m.id === mood)?.label.toLowerCase()} angles`, "Writing hooks, primary text and headlines", "Matching each angle to a format"];
  const t = useToolRun<CmResult>("creative-machine", steps);
  const can = product.trim().length >= 3 || !!photo;

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (can) t.run({ product, photo, mood, audience, offer, lang }); }}>
        <label className="tl-f"><span>What are you selling?</span>
          <textarea rows={3} maxLength={400} value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. Cherry Pop: fizzy cherry soda, no added sugar, ₹60 a can" />
        </label>
        <ImageDrop value={photo} onChange={setPhoto} label="Product photo (optional)" hint="It looks at your packaging and colours too" />
        <div className="tl-f"><span>Mood</span>
          <div className="cm-moods">{CM_MOODS.map((m) => <button type="button" key={m.id} className={mood === m.id ? "on" : ""} onClick={() => setMood(m.id)}><i>{m.emoji}</i><b>{m.label}</b><small>{m.line}</small></button>)}</div>
        </div>
        <label className="tl-f"><span>Who is it for? <small>optional</small></span><input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g. college students, young office workers" /></label>
        <label className="tl-f"><span>Price or offer <small>optional</small></span><input value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="e.g. Pack of 6 for ₹299" /></label>
        <div className="tl-f"><span>Language</span><Seg value={lang} set={setLang} items={LANGS} /></div>
        <button className="tl-btn wide" type="submit" disabled={t.busy || !can}>{t.busy ? "Spinning…" : "🎰 Pull the lever"}</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <><div className="cm-reels" aria-hidden="true">{[0, 1, 2].map((i) => <div key={i} className="cm-reel"><div style={{ animationDelay: `${i * -0.2}s` }}>{["🪝", "💥", "🎯", "😱", "✨", "🤪", "🛒", "🪝"].map((e, j) => <span key={j}>{e}</span>)}</div></div>)}</div><Steps steps={steps} step={t.step} /></>}
        {t.needSignin && <Gate slug="creative-machine" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !t.res && !t.needSignin && !t.err && (
          <div className="tl-panel hg-empty">
            <p className="tl-hand">what you get</p>
            <ol className="hg-how">
              <li><b>3 angles,</b> one for strangers, one for people comparing, one for people ready to buy.</li>
              <li><b>For each:</b> 3 hooks, short and long primary text, 3 headlines, a description and a CTA.</li>
              <li><b>What the ad shows,</b> and the burrow format to make it in one click.</li>
            </ol>
          </div>
        )}
        {t.res && (
          <>
            <div className="tl-panel hg-found">
              <p className="tl-hand">what we found</p>
              {t.res.understood && <p className="cm-und">{t.res.understood}</p>}
              {!!t.res.competitors.length && <ul className="hg-comp">{t.res.competitors.map((c) => <li key={c.name}><b>{c.name}</b><span>{c.angle}</span></li>)}</ul>}
              {t.res.gap && <div className="hg-gap"><b>Your gap</b><p>{t.res.gap}</p></div>}
            </div>
            <div className="cm-angles">{t.res.angles.map((a, i) => <Angle key={a.name + i} a={a} n={i + 1} />)}</div>
            <Sources sources={t.res.sources} searches={t.res.searches} />
          </>
        )}
      </section>
    </div>
  );
}

function Angle({ a, n }: { a: CmAngle; n: number }) {
  const [long, setLong] = useState(false);
  const all = [`ANGLE ${n}: ${a.name}`, a.insight, "", "Hooks:", ...a.hooks.map((h) => "- " + h), "", "Primary text:", a.primaryLong || a.primaryShort, "", "Headlines:", ...a.headlines.map((h) => "- " + h), "", `Description: ${a.description}`, `CTA: ${a.cta}`, "", `Visual: ${a.visual}`].join("\n");
  return (
    <article className="tl-panel cm-angle">
      <header className="cm-ah">
        <span className="cm-n">{n}</span>
        <div><span className="hg-chip" style={{ background: STAGE[a.stage].color }}>{STAGE[a.stage].label}</span><h3>{a.name}</h3><p>{a.insight}</p></div>
        <Copy text={all} label="Copy all" />
      </header>
      <div className="cm-sec"><h4>Hooks</h4><ul className="cm-list">{a.hooks.map((h) => <li key={h}><span>{h}</span><Copy text={h} /></li>)}</ul></div>
      <div className="cm-sec">
        <h4>Primary text <span className="tl-seg sm"><button type="button" className={!long ? "on" : ""} onClick={() => setLong(false)}>Short</button><button type="button" className={long ? "on" : ""} onClick={() => setLong(true)}>Long</button></span></h4>
        <div className="cm-primary"><p>{long ? a.primaryLong : a.primaryShort}</p><Copy text={long ? a.primaryLong : a.primaryShort} /></div>
      </div>
      <div className="cm-sec"><h4>Headlines</h4><div className="cm-heads">{a.headlines.map((h) => <span key={h}>{h}<Copy text={h} label="⧉" className="kc tiny" /></span>)}</div></div>
      <div className="cm-row"><div><h4>Description</h4><p>{a.description}</p></div><div><h4>Button</h4><p className="cm-cta">{a.cta}</p></div></div>
      <div className="cm-visual"><h4>🎨 What the ad shows</h4><p>{a.visual}</p></div>
      {a.format && <Link className="cm-make" href={`/make?t=${a.format}&hook=${encodeURIComponent(a.hooks[0] || "")}`}>Make it as “{a.formatName}” in burrow →</Link>}
    </article>
  );
}
