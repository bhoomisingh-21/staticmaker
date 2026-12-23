"use client";
// The template gallery: every format from the funnel board, sorted by TOFU / MOFU / BOFU,
// previewed live with a sample brand. Clicking one opens it in /make with your own product.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import AdFrame from "@/components/ad/AdFrame";
import { GROUPS, STAGES, demoData, renderAd, templateById, templates, type Group, type Lang, type Stage } from "@/lib/templates";

// Each funnel stage has its own colour, used for its tab, its band and its cards
const LOOK: Record<Stage, { emoji: string; short: string; line: string }> = {
  tofu: { emoji: "👀", short: "Stop the scroll", line: "For people who've never heard of you. Name the pain or the audience in one glance." },
  mofu: { emoji: "🤔", short: "Build belief", line: "For people who are curious. Proof, comparisons and real words from real buyers." },
  bofu: { emoji: "🛒", short: "Get the sale", line: "For people who are almost there. A reason to buy today, wrapped in a story." },
};
const HERO = ["whatsapp-chat", "search-autocomplete", "receipt", "price-drop", "notes-app"];

export default function Gallery() {
  const [stage, setStage] = useState<Stage | "all">("all");
  const [group, setGroup] = useState<Group | "all">("all");
  const [lang, setLang] = useState<Lang>("en");
  const [q, setQ] = useState("");
  const list = useMemo(() => templates.filter((t) =>
    (stage === "all" || t.stage === stage) && (group === "all" || t.group === group) &&
    (!q.trim() || (t.name + " " + t.why).toLowerCase().includes(q.trim().toLowerCase()))), [stage, group, q]);
  const count = (s: Stage) => templates.filter((t) => t.stage === s).length;
  // Cards fill their grid column exactly, at any screen width
  const barRef = useRef<HTMLDivElement>(null);
  const [cardW, setCardW] = useState(260);
  useEffect(() => {
    const el = barRef.current; if (!el) return;
    const fit = () => {
      const cs = getComputedStyle(el);
      const W = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const min = W < 640 ? 150 : 250, gap = W < 640 ? 12 : 20;
      const cols = Math.max(1, Math.floor((W + gap) / (min + gap)));
      setCardW(Math.floor((W - gap * (cols - 1)) / cols));
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);
  const hero = useMemo(() => HERO.map((id) => templateById(id)!).filter(Boolean), []);

  return (
    <div className="tg">
      <header className="tg-top">
        <Link className="tg-logo" href="/"><img className="tg-bmark" src="/burrow-mark.svg" alt="" width={30} height={30} />burrow</Link>
        <nav className="tg-nav" aria-label="Main"><Link href="/make">Make</Link><Link className="on" href="/templates">Templates</Link></nav>
        <Link className="tg-cta" href="/make">Make an ad →</Link>
      </header>

      {/* ── hero ── */}
      <section className="tg-hero">
        <div className="tg-hero-copy">
          <p className="tg-kicker">The swipe file, ready to use</p>
          <h1>{templates.length} ad formats that <em>already sell.</em></h1>
          <p>Search bars, WhatsApp chats, receipts, “we overstocked” letters. Real formats Indian D2C brands run on Meta, drawn in code so your text and prices are always right.</p>
          <div className="tg-hero-cta">
            <Link className="tg-btn or" href="/make">Paste your product link →</Link>
            <a className="tg-btn ghost" href="#browse">Browse formats</a>
          </div>
        </div>
        <div className="tg-fan" aria-hidden="true">
          {hero.map((t, i) => (
            <div key={t.id} className="tg-fan-card" style={{ ["--i" as string]: i - 2 }}>
              <AdFrame html={renderAd(t, demoData(t, "en"), "4:5")} w={1080} h={1350} width={190} />
            </div>
          ))}
        </div>
      </section>

      {/* ── pick a stage ── */}
      <section className="tg-stages" id="browse" aria-label="Funnel stage">
        {STAGES.map((s) => (
          <button key={s.id} className={"tg-stagecard " + s.id + (stage === s.id ? " on" : "")} onClick={() => setStage(stage === s.id ? "all" : s.id)} aria-pressed={stage === s.id}>
            <span className="tg-sc-top"><span className="tg-sc-emoji">{LOOK[s.id].emoji}</span><b>{s.id.toUpperCase()}</b><span className="tg-sc-n">{count(s.id)}</span></span>
            <strong>{LOOK[s.id].short}</strong>
            <span className="tg-sc-line">{LOOK[s.id].line}</span>
          </button>
        ))}
      </section>

      {/* ── filters ── */}
      <div className="tg-bar">
        <div className="tg-bar-in" ref={barRef}>
          <div className="tg-chips" role="group" aria-label="Format type">
            <button className={group === "all" ? "on" : ""} onClick={() => setGroup("all")}>All</button>
            {(Object.keys(GROUPS) as Group[]).map((g) => <button key={g} className={group === g ? "on" : ""} onClick={() => setGroup(g)}>{GROUPS[g]}</button>)}
          </div>
          <div className="tg-bar-r">
            <label className="sr" htmlFor="tg-q">Search templates</label>
            <input id="tg-q" type="search" placeholder="🔍  chat, receipt, review…" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="tg-seg" role="group" aria-label="Example language">
              <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
              <button className={lang === "hl" ? "on" : ""} onClick={() => setLang("hl")}>Hinglish</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── the formats, one colour band per stage ── */}
      {STAGES.filter((s) => stage === "all" || s.id === stage).map((s) => {
        const items = list.filter((t) => t.stage === s.id);
        if (!items.length) return null;
        return (
          <section key={s.id} className={"tg-band " + s.id} id={s.id}>
            <div className="tg-band-in">
              <div className="tg-band-h">
                <h2><span className="tg-pill">{s.id.toUpperCase()}</span>{LOOK[s.id].short}</h2>
                <p>{s.tip}</p>
              </div>
              <div className="tg-grid" style={{ gridTemplateColumns: `repeat(auto-fill,${cardW}px)` }}>
                {items.map((t, i) => (
                  <Link key={t.id} href={`/make?t=${t.id}`} className="tg-card" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
                    <div className="tg-prev">
                      <AdFrame html={renderAd(t, demoData(t, lang), "4:5")} w={1080} h={1350} width={cardW} />
                      <span className="tg-over"><span className="tg-why">{t.why}</span><span className="tg-use">Use this format →</span></span>
                    </div>
                    <div className="tg-name"><b>{t.name}</b><small>{GROUPS[t.group]}</small></div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })}
      {!list.length && <p className="tg-empty">No formats match. Try another word or clear the filters.</p>}

      <section className="tg-end">
        <h2>Found one you like?</h2>
        <p>Paste your product link. It fills in with your photo, price and brand colours in a few seconds.</p>
        <Link className="tg-btn or" href="/make">Make my first ad →</Link>
        <small>Example brand “glowe” is made up. Your ads use your own product, words and brand.</small>
      </section>
    </div>
  );
}
