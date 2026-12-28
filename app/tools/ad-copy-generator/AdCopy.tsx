"use client";
// Primary text & headline generator: a short form, research progress, then copy sets shown as real-looking
// Meta feed ads (with the "See more" fold and character counts), extra headlines, and "write more" for both.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Copy, Gate, LANGS, NotResearched, Seg, Sources, Steps, WhatYouGet, useDraft, useToolRun } from "@/components/tools/kit";
import { MOODS } from "@/lib/tools/hooks";
import { ANGLES, HEADLINE_MAX, LENGTHS, PRIMARY_FOLD, type CopyMore, type CopyResult, type CopySet } from "@/lib/tools/adcopy";

const EXAMPLE = { product: "Everyday Canvas Sneaker: light, washable canvas sneakers, made in India, ₹2,499", audience: "Office goers in Bengaluru who walk a lot and hate sweaty shoes", offer: "₹3,299 → ₹2,499 this week, free returns", hook: "" };

export default function AdCopy() {
  const { v: f, set, setAll } = useDraft("adcopy", { product: "", audience: "", offer: "", hook: "", moods: ["direct"] as string[], lang: "en", length: "medium" });
  const steps = ["Searching Google for brands like yours", "Reading what buyers say in reviews", "Spotting lines every competitor uses", "Finding what nobody is saying", "Writing 4 primary texts with headlines", "Writing 10 more headlines", "Checking against Meta's ad rules"];
  const t = useToolRun<CopyResult>("ad-copy", steps);
  const [sets, setSets] = useState<CopySet[]>([]);
  const [heads, setHeads] = useState<string[]>([]);
  const [more, setMore] = useState<"" | "sets" | "headlines">("");
  const [moreErr, setMoreErr] = useState("");
  const [needSignin, setNeedSignin] = useState(false);
  const [tab, setTab] = useState("all");
  useEffect(() => { if (t.res) { setSets(t.res.sets); setHeads(t.res.headlines); setTab("all"); setMoreErr(""); } }, [t.res]);
  const can = f.product.trim().length >= 3;
  const toggleMood = (id: string) => set("moods", f.moods.includes(id) ? f.moods.filter((x) => x !== id) : [...f.moods, id].slice(-2));
  const angles = [...new Set(sets.map((s) => s.angle))];
  const shown = sets.filter((s) => tab === "all" || (tab === "pick" ? s.pick : s.angle === tab));

  async function writeMore(what: "sets" | "headlines") {
    if (!t.res || more) return;
    setMore(what); setMoreErr("");
    const avoid = what === "sets" ? sets.map((s) => s.primary.split("\n")[0]) : heads.concat(sets.map((s) => s.headline));
    try {
      const r = await fetch("/api/tools/ad-copy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, mode: "more", what, research: t.res.research, avoid }) }).catch(() => null);
      if (!r) throw new Error("Couldn't connect. Check your internet and try again.");
      const j = (await r.json().catch(() => ({}))) as CopyMore & { error?: string };
      if (r.status === 401) { setNeedSignin(true); return; }
      if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
      if (j.sets) { setSets((o) => [...o, ...j.sets!.map((s) => ({ ...s, pick: false, fresh: true }))]); setTab("all"); }
      if (j.headlines) setHeads((o) => [...o, ...j.headlines!]);
    } catch (e) { setMoreErr((e as Error).message); } finally { setMore(""); }
  }

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (can) t.run(f); }}>
        <label className="tl-f"><span>What are you selling?</span>
          <textarea rows={3} maxLength={300} value={f.product} onChange={(e) => set("product", e.target.value)} placeholder="e.g. Washable canvas sneakers, made in India, ₹2,499" />
        </label>
        <label className="tl-f"><span>Who is it for? <small>optional</small></span>
          <input value={f.audience} maxLength={200} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. office goers who walk a lot" />
        </label>
        <label className="tl-f"><span>Price or offer <small>optional</small></span>
          <input value={f.offer} maxLength={120} onChange={(e) => set("offer", e.target.value)} placeholder="e.g. ₹2,499, free returns" />
        </label>
        <label className="tl-f"><span>Got a hook already? <small>optional</small></span>
          <input value={f.hook} maxLength={160} onChange={(e) => set("hook", e.target.value)} placeholder="Paste one from the hook generator" />
        </label>
        <div className="tl-f"><span>Mood <small>up to 2</small></span>
          <div className="tl-chips">{MOODS.filter((m) => m.id !== "scary").map((m) => <button type="button" key={m.id} aria-pressed={f.moods.includes(m.id)} onClick={() => toggleMood(m.id)}>{m.label}</button>)}</div>
        </div>
        <div className="tl-f"><span>Primary text length</span><Seg label="Length" value={f.length} set={(x) => set("length", x)} items={LENGTHS} /></div>
        <div className="tl-f"><span>Language</span><Seg label="Language" value={f.lang} set={(x) => set("lang", x)} items={LANGS} /></div>
        <button className="tl-btn wide" type="submit" disabled={t.busy || !can}>{t.busy ? "Working…" : "Write my ad copy"}</button>
        <button type="button" className="tl-ghost" onClick={() => setAll((o) => ({ ...o, ...EXAMPLE }))}>Fill in an example</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {(t.needSignin || needSignin) && <Gate slug="ad-copy-generator" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !t.res && !t.needSignin && !t.err && <WhatYouGet items={[["4 ready ads", "Primary text, headline and description that work together, shown the way Meta will show them."], ["10 more headlines", "Under 40 characters, so they never get cut off."], ["Write more", "Not feeling it? Get 4 new ads or 10 new headlines as many times as you like."]]} />}

        {t.res && (
          <>
            <NotResearched offline={t.res.offline} />
            {(t.res.research.gap || t.res.research.buyerWords.length > 0) && (
              <div className="tl-panel fd">
                <h2>{t.res.offline ? "Starting point" : "What it found"}{t.res.research.category && <small>{t.res.research.category}</small>}</h2>
                {t.res.research.gap && <p className="fd-gap"><b>Your gap</b>{t.res.research.gap}</p>}
                {!!t.res.research.buyerWords.length && <p className="ac-words">{t.res.research.buyerWords.map((w) => <span key={w}>“{w.replace(/^["“”]+|["“”]+$/g, "")}”</span>)}</p>}
              </div>
            )}

            <div className="fl" role="group" aria-label="Filter ads">
              <button aria-pressed={tab === "all"} onClick={() => setTab("all")}>All {sets.length}</button>
              {sets.some((s) => s.pick) && <button aria-pressed={tab === "pick"} onClick={() => setTab("pick")}>Best</button>}
              {angles.map((a) => <button key={a} aria-pressed={tab === a} onClick={() => setTab(a)}>{ANGLES[a].label}</button>)}
            </div>
            <div className="ac-grid">{shown.map((s, i) => <AdCard key={s.primary + i} s={s} brand={brandName(f.product)} />)}</div>
            <button type="button" className="tl-btn alt ac-more" onClick={() => writeMore("sets")} disabled={!!more}>{more === "sets" ? "Writing 4 more…" : "✨ Write 4 more ads"}</button>

            <div className="tl-panel ac-heads">
              <div className="ac-hh"><h2>Headlines <small>{heads.length}</small></h2><Copy text={heads.join("\n")} label="Copy all" /></div>
              <ul>{heads.map((h) => <li key={h}><span>{h}</span><Count n={h.length} max={HEADLINE_MAX} /><Copy text={h} /></li>)}</ul>
              <button type="button" className="tl-btn alt" onClick={() => writeMore("headlines")} disabled={!!more}>{more === "headlines" ? "Writing 10 more…" : "✨ 10 more headlines"}</button>
            </div>
            {moreErr && <p className="tl-err" role="alert">{moreErr}</p>}
            <Sources sources={t.res.sources} searches={t.res.searches} />
          </>
        )}
      </section>
    </div>
  );
}

const brandName = (p: string) => (p.split(/[:,–-]/)[0].trim().split(/\s+/).slice(0, 3).join(" ") || "Your brand").slice(0, 28);
const Count = ({ n, max }: { n: number; max: number }) => <span className={"ac-n" + (n > max ? " over" : "")}>{n}/{max}</span>;

// One copy set, laid out like a Meta feed ad, with the "See more" fold where Meta puts it
function AdCard({ s, brand }: { s: CopySet & { fresh?: boolean }; brand: string }) {
  const [open, setOpen] = useState(false);
  const long = s.primary.length > PRIMARY_FOLD;
  const cut = long ? s.primary.slice(0, PRIMARY_FOLD).replace(/\s+\S*$/, "") : s.primary;
  const first = s.primary.split("\n")[0];
  return (
    <article className={"ac" + (s.pick ? " pick" : "") + (s.fresh ? " fresh" : "")}>
      <div className="ac-top"><span className="ac-angle">{ANGLES[s.angle].label}</span>{s.pick && <b className="ac-best">Best pick</b>}</div>
      <div className="ac-ad">
        <div className="ac-pg"><span className="ac-av">{brand[0]?.toUpperCase()}</span><p><b>{brand}</b><small>Sponsored · 🌐</small></p><i aria-hidden="true">⋯</i></div>
        <p className="ac-p">{open || !long ? s.primary : cut}{long && !open && <>… <button type="button" onClick={() => setOpen(true)}>See more</button></>}</p>
        <div className="ac-img" aria-hidden="true"><img src="/burrow-mark.svg" alt="" width="34" height="34" /><span>Your ad image</span></div>
        <div className="ac-link"><span><small>{brand.toUpperCase().replace(/\s+/g, "")}.IN</small><b>{s.headline}</b>{s.description && <em>{s.description}</em>}</span><i>Shop now</i></div>
      </div>
      <p className="ac-why">{s.why}</p>
      <div className="ac-meta"><span>Before “See more”: <Count n={Math.min(first.length, s.primary.length)} max={PRIMARY_FOLD} /></span><span>Headline: <Count n={s.headline.length} max={HEADLINE_MAX} /></span></div>
      <div className="ac-act"><Copy text={s.primary} label="Copy text" /><Copy text={s.headline} label="Copy headline" /><Copy text={`${s.primary}\n\nHeadline: ${s.headline}${s.description ? `\nDescription: ${s.description}` : ""}`} label="Copy all" /><Link href={`/make?hook=${encodeURIComponent(s.headline)}`}>Make the ad</Link></div>
    </article>
  );
}
