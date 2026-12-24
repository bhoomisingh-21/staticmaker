"use client";
// The hook generator: a short form, a live research timeline while Gemini searches Google,
// then "what we found" (competitors, buyer words, clichés, the gap) and 12 hooks by style.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MOODS, STYLES, type HookResult } from "@/lib/tools/hooks";

const EXAMPLE = { product: "Cherry Pop: a fizzy cherry soda with no added sugar, ₹60 a can, made in Pune", audience: "College students and young office workers who want a fun drink without the sugar crash", offer: "Pack of 6 for ₹299, free delivery" };
const PLATFORMS = [{ id: "feed", label: "Feed static" }, { id: "reels", label: "Reels / Stories" }, { id: "any", label: "Both" }];
const LANGS = [{ id: "en", label: "English" }, { id: "hl", label: "Hinglish" }, { id: "hi", label: "हिंदी" }];

export default function HookGenerator() {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const [offer, setOffer] = useState("");
  const [platform, setPlatform] = useState("feed");
  const [moods, setMoods] = useState<string[]>(["quirky"]);
  const [lang, setLang] = useState("en");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState("");
  const [needSignin, setNeedSignin] = useState(false);
  const [res, setRes] = useState<HookResult | null>(null);
  const [tab, setTab] = useState("all");
  const [copied, setCopied] = useState("");

  const short = product.split(/[,:.]/)[0].trim().slice(0, 40) || "your product";
  const STEPS = [
    `Searching Google for brands like ${short}`,
    "Reading reviews, Reddit and YouTube comments",
    "Spotting what every competitor already says",
    "Finding the gap nobody talks about",
    "Writing 12 hooks in your mood",
    "Checking them against Meta's ad rules",
  ];
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 3200);
    return () => clearInterval(t);
  }, [busy, STEPS.length]);

  async function run() {
    if (product.trim().length < 3 || busy) return;
    setBusy(true); setStep(0); setErr(""); setNeedSignin(false); setRes(null); setTab("all");
    try {
      const r = await fetch("/api/tools/hooks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product, audience, offer, platform, moods, lang }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401 && j.error === "signin") { setNeedSignin(true); return; }
      if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
      setRes(j as HookResult);
      setTimeout(() => document.getElementById("hg-out")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  const toggleMood = (id: string) => setMoods((m) => m.includes(id) ? m.filter((x) => x !== id) : [...m, id].slice(-2));
  const copy = (t: string) => navigator.clipboard?.writeText(t).then(() => { setCopied(t); setTimeout(() => setCopied(""), 1200); });
  const styles = useMemo(() => res ? [...new Set(res.hooks.map((h) => h.style))] : [], [res]);
  const shown = res ? res.hooks.filter((h) => tab === "all" || (tab === "pick" ? h.pick : h.style === tab)) : [];

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <label className="tl-f"><span>What are you selling? <small>{product.length}/300</small></span>
          <textarea rows={3} maxLength={300} value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. Fizzy cherry soda, no added sugar, ₹60 a can" />
        </label>
        <label className="tl-f"><span>Who is it for? <small>optional</small></span>
          <input value={audience} maxLength={200} onChange={(e) => setAudience(e.target.value)} placeholder="e.g. college students who hate the sugar crash" />
        </label>
        <label className="tl-f"><span>Price or offer <small>optional</small></span>
          <input value={offer} maxLength={120} onChange={(e) => setOffer(e.target.value)} placeholder="e.g. Pack of 6 for ₹299" />
        </label>
        <div className="tl-f"><span>Mood <small>pick up to 2</small></span>
          <div className="tl-chips">{MOODS.map((m) => <button type="button" key={m.id} className={moods.includes(m.id) ? "on" : ""} onClick={() => toggleMood(m.id)}>{m.emoji} {m.label}</button>)}</div>
        </div>
        <div className="hg-row">
          <div className="tl-f"><span>Where</span><div className="tl-seg">{PLATFORMS.map((p) => <button type="button" key={p.id} className={platform === p.id ? "on" : ""} onClick={() => setPlatform(p.id)}>{p.label}</button>)}</div></div>
          <div className="tl-f"><span>Language</span><div className="tl-seg">{LANGS.map((l) => <button type="button" key={l.id} className={lang === l.id ? "on" : ""} onClick={() => setLang(l.id)}>{l.label}</button>)}</div></div>
        </div>
        <button className="tl-btn wide" type="submit" disabled={busy || product.trim().length < 3}>{busy ? "Researching…" : "🔎 Research & write my hooks"}</button>
        <button type="button" className="tl-ghost" onClick={() => { setProduct(EXAMPLE.product); setAudience(EXAMPLE.audience); setOffer(EXAMPLE.offer); }}>Fill in an example</button>
        <p className="tl-fine">Uses only the prices and claims you type, plus facts it finds with a source. Never made-up stats.</p>
      </form>

      <section className="hg-out" id="hg-out" aria-live="polite">
        {busy && (
          <div className="tl-panel hg-live">
            <p className="tl-hand">researching live…</p>
            <ol className="hg-steps">{STEPS.map((s, i) => <li key={s} className={i < step ? "done" : i === step ? "now" : ""}><i />{s}</li>)}</ol>
            <p className="tl-fine">Real Google searches take 20 to 40 seconds. Worth it.</p>
          </div>
        )}

        {needSignin && (
          <div className="tl-panel hg-gate">
            <span className="hg-gate-e" aria-hidden="true">🐰</span>
            <h2>That was your free run.</h2>
            <p>Sign in with your phone number or Google to keep going. Still free.</p>
            <Link className="tl-btn" href="/signin?next=/tools/hook-generator">Sign in to continue →</Link>
          </div>
        )}

        {err && <p className="tl-err" role="alert">{err}</p>}

        {!busy && !res && !needSignin && !err && (
          <div className="tl-panel hg-empty">
            <p className="tl-hand">how it works</p>
            <ol className="hg-how">
              <li><b>🔎 It researches.</b> Searches Google for brands like yours, their ads, and real reviews.</li>
              <li><b>🧠 It finds the gap.</b> What everyone already says, and what buyers want to hear instead.</li>
              <li><b>🪝 It writes.</b> 12 hooks in 7 styles, in your mood and language, checked for Meta's rules.</li>
            </ol>
            <div className="hg-sample" aria-hidden="true">
              <span className="hg-chip" style={{ background: STYLES.contrarian.color }}>Contrarian</span>
              <p>“Your 4pm cold drink is the reason you need a 5pm chai.”</p>
            </div>
          </div>
        )}

        {res && (
          <>
            <div className="tl-panel hg-found">
              <div className="hg-found-h"><p className="tl-hand">what we found</p>{res.research.category && <span className="hg-cat">{res.research.category}</span>}</div>
              {!!res.research.competitors.length && <div className="hg-block"><h3>Competitors and their angle</h3><ul className="hg-comp">{res.research.competitors.map((c) => <li key={c.name}><b>{c.name}</b><span>{c.angle}</span></li>)}</ul></div>}
              <div className="hg-cols">
                {!!res.research.buyerWords.length && <div className="hg-block"><h3>Buyers say</h3><ul className="hg-quotes">{res.research.buyerWords.map((w) => <li key={w}>“{w}”</li>)}</ul></div>}
                {!!res.research.cliches.length && <div className="hg-block"><h3>Everyone already says</h3><ul className="hg-cliche">{res.research.cliches.map((w) => <li key={w}><s>{w}</s></li>)}</ul></div>}
              </div>
              {res.research.gap && <div className="hg-gap"><b>Your gap</b><p>{res.research.gap}</p></div>}
            </div>

            <div className="hg-tabs" role="tablist">
              <button className={tab === "all" ? "on" : ""} onClick={() => setTab("all")}>All {res.hooks.length}</button>
              <button className={tab === "pick" ? "on" : ""} onClick={() => setTab("pick")}>⭐ Our picks</button>
              {styles.map((s) => <button key={s} className={tab === s ? "on" : ""} onClick={() => setTab(s)}>{STYLES[s].label}</button>)}
              <button className="hg-copyall" onClick={() => copy(res.hooks.map((h) => h.text).join("\n"))}>{copied.includes("\n") ? "Copied ✓" : "Copy all"}</button>
            </div>
            <ul className="hg-hooks">
              {shown.map((h) => (
                <li key={h.text} className={"tl-panel hg-hook" + (h.pick ? " pick" : "")}>
                  <div className="hg-hook-top"><span className="hg-chip" style={{ background: STYLES[h.style].color }}>{STYLES[h.style].label}</span>{h.pick && <span className="hg-star">⭐ our pick</span>}</div>
                  <p className="hg-text">{h.text}</p>
                  <p className="hg-why">{h.why}</p>
                  {h.fact !== null && h.fact !== undefined && res.research.facts[h.fact] && <p className="hg-fact">📎 {res.research.facts[h.fact].fact} <i>({res.research.facts[h.fact].source})</i></p>}
                  {h.risk && <p className="hg-risk">⚠️ {h.risk}</p>}
                  <div className="hg-act">
                    <button onClick={() => copy(h.text)}>{copied === h.text ? "Copied ✓" : "Copy"}</button>
                    <Link href={`/make?hook=${encodeURIComponent(h.text)}`}>Make an ad with this →</Link>
                  </div>
                </li>
              ))}
            </ul>

            {res.offline && <p className="tl-fine hg-src">Google search was busy, so these were written from general knowledge, not live research. Run it again later for researched hooks.</p>}
            {!!res.sources.length && (
              <details className="tl-panel hg-src">
                <summary>Sources it read ({res.sources.length})</summary>
                <ul>{res.sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || new URL(s.url).hostname}</a></li>)}</ul>
                {!!res.searches.length && <p className="tl-fine">Searched: {res.searches.join(" · ")}</p>}
              </details>
            )}
          </>
        )}
      </section>
    </div>
  );
}
