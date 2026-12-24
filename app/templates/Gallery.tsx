"use client";
// The template gallery: a sidebar of filters (funnel stage, format type, language), a grid of live previews,
// and a big preview with every size before you use one. Clicking "Use" opens it in /make with your product.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import BackButton from "@/components/site/BackButton";
import AdFrame from "@/components/ad/AdFrame";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { DIMS, GROUPS, STAGES, demoData, renderAd, templateById, templates, type Group, type Lang, type Size, type Stage, type Template } from "@/lib/templates";
import { DEMO_WORDS, type DemoCat } from "@/lib/templates/demos";

const LOOK: Record<Stage, { emoji: string; short: string; line: string; color: string; tint: string }> = {
  tofu: { emoji: "👀", short: "Stop the scroll", line: "For strangers. Name the pain or the person in one glance.", color: "#FF5A1F", tint: "#FFE7DC" },
  mofu: { emoji: "🤔", short: "Build belief", line: "For the curious. Proof, comparisons, real words.", color: "#7C5CFF", tint: "#ECE6FF" },
  bofu: { emoji: "🛒", short: "Get the sale", line: "For the almost-buyers. A reason to buy today.", color: "#10A35A", tint: "#DDF5E7" },
};
const TOWER = [["upi-success", "nutrition-label", "whatsapp-chat", "wedding-card", "recipe-card", "diary-note", "receipt"], ["cricket-scorecard", "meal-plan", "imessage", "reddit-thread", "boarding-pass", "news-headline", "notes-app"]];
// Search also finds templates by the kind of brand shown in their preview ("protein", "jewellery", "service")
const KIND: Record<DemoCat, string> = {
  skin: "skincare beauty serum", sneaker: "sneakers shoes fashion footwear", soda: "soda drinks beverage", froyo: "dessert ice cream food",
  protein: "protein whey supplement fitness gym nutrition", plan: "service coaching meal plan nutrition diet course subscription", coffee: "coffee drinks beverage food",
  jewel: "jewellery jewelry earrings fashion gifting", hair: "haircare hair oil beauty", pet: "pet dog cat food", ghee: "ghee food grocery kitchen",
  candle: "candle home decor fragrance gifting", buds: "earbuds electronics gadgets tech audio",
};
const SUGGEST = ["protein", "service", "jewellery", "chat", "offer"];

export default function Gallery() {
  const [stage, setStage] = useState<Stage | "all">("all");
  const [group, setGroup] = useState<Group | "all">("all");
  const [lang, setLang] = useState<Lang>("en");
  const [q, setQ] = useState("");
  const [dense, setDense] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const match = useCallback((t: Template, s: Stage | "all" = stage, g: Group | "all" = group) =>
    (s === "all" || t.stage === s) && (g === "all" || t.group === g) &&
    (!q.trim() || (t.name + " " + t.why + " " + GROUPS[t.group] + " " + (KIND[DEMO_WORDS[t.id]?.[0] ?? "skin"] || "")).toLowerCase().includes(q.trim().toLowerCase())), [stage, group, q]);
  const list = useMemo(() => STAGES.flatMap((s) => templates.filter((t) => t.stage === s.id && match(t))), [match]);
  const nStage = (s: Stage | "all") => templates.filter((t) => match(t, s, group)).length;
  const nGroup = (g: Group | "all") => templates.filter((t) => match(t, stage, g)).length;

  // Cards fill their columns exactly at any width
  const gridRef = useRef<HTMLDivElement>(null);
  const [cardW, setCardW] = useState(240);
  useEffect(() => {
    const el = gridRef.current; if (!el) return;
    const fit = () => {
      const W = el.clientWidth, small = W < 560;
      const min = small ? 150 : dense ? 170 : 230, gap = small ? 12 : 18;
      const cols = Math.max(small ? 2 : 1, Math.floor((W + gap) / (min + gap)));
      setCardW(Math.floor((W - gap * (cols - 1)) / cols));
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, [dense]);

  const tower = useMemo(() => TOWER.map((col) => col.map((id) => templateById(id)).filter(Boolean) as Template[]), []);
  const clear = () => { setStage("all"); setGroup("all"); setQ(""); };
  const filtered = stage !== "all" || group !== "all" || !!q.trim();

  return (
    <div className="tg">
      <SiteNav active="templates" />

      <section className="tg-hero">
        <div className="tg-hero-copy">
          <div className="tg-back"><BackButton /></div>
          <p className="tg-hand">the swipe file, ready to use</p>
          <h1>{templates.length} ad formats that <em>already sell.</em></h1>
          <p>UPI screens, WhatsApp chats, cricket scorecards, wedding-card invites, nutrition labels. Formats for every kind of Indian brand, from protein and ghee to jewellery and coaching plans, drawn in code so your words and prices are always right.</p>
          <div className="tg-search">
            <span aria-hidden="true">🔍</span>
            <label className="sr" htmlFor="tg-q">Search formats</label>
            <input id="tg-q" type="search" placeholder="Search formats: chat, receipt, review…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="tg-try">Try: {SUGGEST.map((s) => <button key={s} onClick={() => { setQ(s); document.getElementById("browse")?.scrollIntoView({ behavior: "smooth" }); }}>{s}</button>)}</div>
        </div>
        <div className="tg-tower" aria-hidden="true">
          {tower.map((col, c) => (
            <div key={c} className={"tg-col c" + c}><div className="tg-col-in">
              {[...col, ...col].map((t, i) => <div key={t.id + i} className="tg-tcard"><AdFrame html={renderAd(t, demoData(t, "en"), "4:5")} w={1080} h={1350} width={180} /></div>)}
            </div></div>
          ))}
        </div>
      </section>

      <div className="tg-body" id="browse">
        <aside className="tg-side" aria-label="Filters">
          <div className="tg-sb">
            <h3>Funnel stage</h3>
            <button className={"tg-st all" + (stage === "all" ? " on" : "")} onClick={() => setStage("all")}><b>All stages</b><span className="tg-n">{nStage("all")}</span></button>
            {STAGES.map((s) => (
              <button key={s.id} className={"tg-st" + (stage === s.id ? " on" : "")} style={{ ["--sc" as string]: LOOK[s.id].color, ["--st" as string]: LOOK[s.id].tint }} onClick={() => setStage(stage === s.id ? "all" : s.id)}>
                <span className="tg-st-e" aria-hidden="true">{LOOK[s.id].emoji}</span>
                <span className="tg-st-t"><b>{s.id.toUpperCase()} · {LOOK[s.id].short}</b><small>{LOOK[s.id].line}</small></span>
                <span className="tg-n">{nStage(s.id)}</span>
              </button>
            ))}
          </div>
          <div className="tg-sb">
            <h3>Format type</h3>
            <button className={"tg-ty" + (group === "all" ? " on" : "")} onClick={() => setGroup("all")}>All types<span className="tg-n">{nGroup("all")}</span></button>
            {(Object.keys(GROUPS) as Group[]).map((g) => <button key={g} className={"tg-ty" + (group === g ? " on" : "")} onClick={() => setGroup(group === g ? "all" : g)}>{GROUPS[g]}<span className="tg-n">{nGroup(g)}</span></button>)}
          </div>
          <div className="tg-sb">
            <h3>Example words</h3>
            <div className="tg-seg"><button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button><button className={lang === "hl" ? "on" : ""} onClick={() => setLang("hl")}>Hinglish</button></div>
          </div>
          <div className="tg-tip"><p className="tg-hand">new to this?</p><p>Run all three stages together: TOFU finds new people, MOFU convinces them, BOFU closes the sale. Start with 2 or 3 from each.</p></div>
        </aside>

        <main className="tg-main">
          <div className="tg-mfilters">
            <div className="tg-mchips">
              <button className={stage === "all" ? "on" : ""} onClick={() => setStage("all")}>All</button>
              {STAGES.map((s) => <button key={s.id} className={stage === s.id ? "on" : ""} onClick={() => setStage(s.id)}>{LOOK[s.id].emoji} {s.id.toUpperCase()}</button>)}
            </div>
            <select aria-label="Format type" value={group} onChange={(e) => setGroup(e.target.value as Group | "all")}>
              <option value="all">All types</option>
              {(Object.keys(GROUPS) as Group[]).map((g) => <option key={g} value={g}>{GROUPS[g]}</option>)}
            </select>
          </div>
          <div className="tg-tool">
            <b>{list.length} {list.length === 1 ? "format" : "formats"}</b>
            {filtered && <button className="tg-clear" onClick={clear}>Clear filters ✕</button>}
            <div className="tg-seg sm" role="group" aria-label="Card size"><button className={!dense ? "on" : ""} onClick={() => setDense(false)}>Big</button><button className={dense ? "on" : ""} onClick={() => setDense(true)}>Small</button></div>
          </div>
          <div className="tg-grid" ref={gridRef} style={{ gridTemplateColumns: `repeat(auto-fill,${cardW}px)` }}>
            {list.map((t, i) => (
              <article key={t.id} className="tg-card" style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}>
                <button className="tg-prev" onClick={() => setOpen(t.id)} aria-label={`Preview ${t.name}`}>
                  <AdFrame html={renderAd(t, demoData(t, lang), "4:5")} w={1080} h={1350} width={cardW} />
                  <span className="tg-tag" style={{ background: LOOK[t.stage].color }}>{t.stage.toUpperCase()}</span>
                  <span className="tg-over"><span className="tg-why">{t.why}</span><span className="tg-look">Preview all sizes</span></span>
                </button>
                <div className="tg-name">
                  <span><b>{t.name}</b><small>{GROUPS[t.group]}</small></span>
                  <Link href={`/make?t=${t.id}`} className="tg-use">Use this</Link>
                </div>
              </article>
            ))}
          </div>
          {!list.length && <div className="tg-empty"><p>No formats match “{q}”.</p><button onClick={clear}>Clear filters</button></div>}
        </main>
      </div>

      <section className="tg-end">
        <h2>Found one you like?</h2>
        <p>Paste your product link. It fills in with your photo, price and brand colours in seconds.</p>
        <Link className="tg-btn" href="/make">Make my first ad →</Link>
        <small>Example brands are made up. Your ads use your own product, words and brand.</small>
      </section>
      <SiteFooter />

      {open && <Preview id={open} lang={lang} list={list} onClose={() => setOpen(null)} onGo={setOpen} />}
    </div>
  );
}

function Preview({ id, lang, list, onClose, onGo }: { id: string; lang: Lang; list: Template[]; onClose: () => void; onGo: (id: string) => void }) {
  const t = templateById(id)!;
  const [size, setSize] = useState<Size>("4:5");
  const idx = list.findIndex((x) => x.id === id);
  const prev = list[(idx - 1 + list.length) % list.length], next = list[(idx + 1) % list.length];
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight" && next) onGo(next.id); if (e.key === "ArrowLeft" && prev) onGo(prev.id); };
    addEventListener("keydown", k); document.documentElement.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.documentElement.style.overflow = ""; };
  }, [onClose, onGo, next, prev]);
  const [w, h] = DIMS[size];
  const maxH = Math.min(innerHeight * 0.62, 600);
  const width = Math.max(160, Math.min(Math.round((maxH * w) / h), innerWidth - 80, 440));
  const look = LOOK[t.stage];
  return (
    <div className="tg-modal" role="dialog" aria-modal="true" aria-label={t.name} onClick={onClose}>
      <div className="tg-dlg" onClick={(e) => e.stopPropagation()}>
        <button className="tg-x" onClick={onClose} aria-label="Close">✕</button>
        <div className="tg-dlg-prev" style={{ background: look.tint }}>
          <AdFrame html={renderAd(t, demoData(t, lang), size)} w={w} h={h} width={width} />
          <div className="tg-seg">{(["1:1", "4:5", "9:16"] as Size[]).map((s) => <button key={s} className={size === s ? "on" : ""} onClick={() => setSize(s)}>{s}</button>)}</div>
        </div>
        <div className="tg-dlg-info">
          <span className="tg-tag static" style={{ background: look.color }}>{t.stage.toUpperCase()} · {look.short}</span>
          <h2>{t.name}</h2>
          <p className="tg-dlg-g">{GROUPS[t.group]}</p>
          <h3>Why it works</h3>
          <p>{t.why}</p>
          <h3>Best for</h3>
          <p>{STAGES.find((s) => s.id === t.stage)?.tip}</p>
          <Link className="tg-btn" href={`/make?t=${t.id}`}>Make this with my product →</Link>
          <p className="tg-fine">Opens in burrow with your product, price and brand colours.</p>
          {list.length > 1 && <div className="tg-nav2"><button onClick={() => onGo(prev.id)}>← {prev.name}</button><button onClick={() => onGo(next.id)}>{next.name} →</button></div>}
        </div>
      </div>
    </div>
  );
}
