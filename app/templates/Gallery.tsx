"use client";
// The template gallery: every format from the funnel board, sorted by TOFU / MOFU / BOFU,
// previewed live with a sample brand. "Use this" opens it in /make with your own product.
import { useMemo, useState } from "react";
import Link from "next/link";
import AdFrame from "@/components/ad/AdFrame";
import { GROUPS, STAGES, demoData, renderAd, templates, type Group, type Lang, type Stage } from "@/lib/templates";

const PATTERNS = [
  { format: "Search & AI chat", tofu: "Autocomplete of a pain", mofu: "Image results + reviews", bofu: "Sponsored result with the offer" },
  { format: "Chats, notes & inboxes", tofu: "Notes-app confession", mofu: "WhatsApp recommendation", bofu: "Lock-screen sale notifications" },
  { format: "Posters & notes on a wall", tofu: "“Missing” poster", mofu: "Whiteboard checklist", bofu: "“Wanted” poster with the offer" },
  { format: "Brand letters", tofu: "—", mofu: "Honest “hype vs real”", bofu: "“We overstocked / we messed up” + offer" },
  { format: "Then vs now", tofu: "Audience callout", mofu: "Results timeline, before/after", bofu: "“Last year me vs this year me” + price" },
];

export default function Gallery() {
  const [stage, setStage] = useState<Stage | "all">("all");
  const [group, setGroup] = useState<Group | "all">("all");
  const [lang, setLang] = useState<Lang>("en");
  const [q, setQ] = useState("");
  const list = useMemo(() => templates.filter((t) =>
    (stage === "all" || t.stage === stage) && (group === "all" || t.group === group) &&
    (!q.trim() || (t.name + " " + t.why).toLowerCase().includes(q.trim().toLowerCase()))), [stage, group, q]);
  const counts = { tofu: templates.filter((t) => t.stage === "tofu").length, mofu: templates.filter((t) => t.stage === "mofu").length, bofu: templates.filter((t) => t.stage === "bofu").length };

  return (
    <main className="tg">
      <header className="tg-top">
        <Link className="tg-logo" href="/"><span className="tg-mark">m</span>makestatics</Link>
        <nav className="tg-nav" aria-label="Main"><Link href="/make">Make</Link><Link className="on" href="/templates">Templates</Link></nav>
        <Link className="tg-cta" href="/make">Make an ad →</Link>
      </header>

      <section className="tg-hero">
        <h1>{templates.length} ad formats that already work. <em>None of them look like AI.</em></h1>
        <p>Every template copies a real static ad format that brands are running right now: search bars, WhatsApp chats, receipts, “we overstocked” letters. Pick one, paste your product link, and it fills in with your photo, prices and colours.</p>
        <div className="tg-counts"><span><b>{counts.tofu}</b> TOFU · stop the scroll</span><span><b>{counts.mofu}</b> MOFU · build belief</span><span><b>{counts.bofu}</b> BOFU · buy now</span></div>
      </section>

      <div className="tg-filters">
        <div className="tg-seg" role="group" aria-label="Funnel stage">
          {(["all", "tofu", "mofu", "bofu"] as const).map((s) => <button key={s} className={stage === s ? "on" : ""} onClick={() => setStage(s)}>{s === "all" ? "All stages" : s.toUpperCase()}</button>)}
        </div>
        <div className="tg-chips" role="group" aria-label="Format type">
          <button className={group === "all" ? "on" : ""} onClick={() => setGroup("all")}>All formats</button>
          {(Object.keys(GROUPS) as Group[]).map((g) => <button key={g} className={group === g ? "on" : ""} onClick={() => setGroup(g)}>{GROUPS[g]}</button>)}
        </div>
        <div className="tg-right">
          <label className="sr" htmlFor="tg-q">Search templates</label>
          <input id="tg-q" placeholder="Search: chat, receipt, review…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="tg-seg small" role="group" aria-label="Example language">
            <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
            <button className={lang === "hl" ? "on" : ""} onClick={() => setLang("hl")}>Hinglish</button>
          </div>
        </div>
      </div>

      {STAGES.filter((s) => stage === "all" || s.id === stage).map((s) => {
        const items = list.filter((t) => t.stage === s.id);
        if (!items.length) return null;
        return (
          <section key={s.id} className="tg-stage" id={s.id}>
            <div className="tg-stage-h">
              <h2><span className={"tg-pill " + s.id}>{s.id.toUpperCase()}</span> {s.name.split("·")[1]}</h2>
              <p><b>{s.job}</b> {s.tip}</p>
            </div>
            <div className="tg-grid">
              {items.map((t) => (
                <article key={t.id} className="tg-card">
                  <div className="tg-prev">
                    <AdFrame html={renderAd(t, demoData(t, lang), "4:5")} w={1080} h={1350} width={272} />
                    <Link href={`/make?t=${t.id}`} className="tg-hit" aria-label={`Use ${t.name}`} />
                  </div>
                  <div className="tg-meta">
                    <div className="tg-name"><b>{t.name}</b>{t.usesPhoto && <span className="tg-tag">uses photo</span>}</div>
                    <p>{t.why}</p>
                    <div className="tg-foot"><small>{GROUPS[t.group]} · swipe #{t.inspired.join(", #")}</small><Link href={`/make?t=${t.id}`}>Use this →</Link></div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
      {!list.length && <p className="tg-empty">No templates match. Try another word or clear the filters.</p>}

      <section className="tg-patterns">
        <h2>Same format, three jobs</h2>
        <p>The native formats work at every stage. What changes is the message inside them.</p>
        <div className="tg-table" role="table">
          <div role="row" className="tg-tr th"><span role="columnheader">Format</span><span role="columnheader">TOFU</span><span role="columnheader">MOFU</span><span role="columnheader">BOFU</span></div>
          {PATTERNS.map((p) => <div role="row" className="tg-tr" key={p.format}><b role="cell">{p.format}</b><span role="cell">{p.tofu}</span><span role="cell">{p.mofu}</span><span role="cell">{p.bofu}</span></div>)}
        </div>
      </section>
      <p className="tg-small">Example brand “glowe” and its products are made up. Templates are inspired by public ad formats; your ads use your own product, words and brand.</p>
    </main>
  );
}
