"use client";
// The template library: real statics (images) sorted by funnel stage, top winners, festive and category, with a
// search that finds a static by what it looks like ("before after", "chat screenshot"), not by its exact name.
// Clicking a static opens a big preview; "Make my version" opens /make with it as the layout to copy.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { LIB, ORDER, famLabel, fullSrc, isWinner, search, similarTo, statics, thumbSrc, type Stage, type StaticAd } from "@/lib/statics/search";

const STAGE: Record<Stage, { label: string; short: string; line: string; c: string }> = {
  tofu: { label: "TOFU", short: "Stop the scroll", line: "For strangers. Hooks that name the pain or the person.", c: "#FF5A1F" },
  mofu: { label: "MOFU", short: "Build belief", line: "For the curious. Proof, comparisons and real words.", c: "#7C5CFF" },
  bofu: { label: "BOFU", short: "Close the sale", line: "For almost-buyers. Offers and a reason to buy today.", c: "#10A35A" },
  festive: { label: "FESTIVE", short: "Festive & seasonal", line: "Gifting, sales and seasonal drops.", c: "#F2344B" },
};
type Tab = "all" | "top" | Stage | "category";
const TABS: [Tab, string][] = [["all", "All statics"], ["top", "Top winners"], ["tofu", "TOFU · Stop the scroll"], ["mofu", "MOFU · Build belief"], ["bofu", "BOFU · Close the sale"], ["festive", "Festive & seasonal"], ["category", "By category"]];
const FEATURED = ["before-after", "us-vs-them", "screenshot", "review", "handwritten", "lofi", "offer", "gift", "stat", "callouts", "headline", "festive"];
const HINTS = ["before after", "us vs them", "chat screenshot", "free gift", "handwritten note", "price per day", "diwali offer", "customer review", "ugly static"];
const CATS = [...new Set(ORDER.filter((i) => i.cat).map((i) => i.cat))];
const inTab = (it: StaticAd, t: Tab) => t === "all" ? true : t === "top" ? isWinner(it) : t === "category" ? !!it.cat : it.stage === t;

export default function Gallery() {
  const [tab, setTab] = useState<Tab>("all");
  const [lay, setLay] = useState("");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const qRef = useRef<HTMLInputElement>(null);

  // Deep links: /templates?q=before+after, ?tab=bofu, ?s=w19
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const t = p.get("tab") as Tab | null; if (t && TABS.some(([x]) => x === t)) setTab(t);
    if (p.get("q")) setQ(p.get("q")!.slice(0, 80));
    if (p.get("s") && statics.some((i) => i.id === p.get("s"))) setOpen(p.get("s"));
  }, []);
  useEffect(() => {
    const p = new URLSearchParams(); if (q.trim()) p.set("q", q.trim()); if (tab !== "all") p.set("tab", tab); if (open) p.set("s", open);
    history.replaceState(null, "", location.pathname + (p.size ? "?" + p : ""));
  }, [q, tab, open]);
  // "/" jumps to search
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "/" && document.activeElement?.tagName !== "INPUT") { e.preventDefault(); qRef.current?.focus(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  // The search box shows a new example every few seconds while it's empty
  const [hint, setHint] = useState(0);
  useEffect(() => { const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2600); return () => clearInterval(t); }, []);

  const jump = () => requestAnimationFrame(() => mainRef.current?.scrollIntoView({ behavior: "smooth" }));
  const go = (o: { tab?: Tab; lay?: string; cat?: string; q?: string }) => {
    setTab(o.tab ?? "all"); setLay(o.lay ?? ""); setCat(o.cat ?? ""); setQ(o.q ?? ""); setOpen(null); jump();
  };

  const res = useMemo(() => (q.trim() ? search(q) : null), [q]);
  const base = useMemo(() => ORDER.filter((i) => inTab(i, tab) && (!cat || i.cat === cat)), [tab, cat]);
  const layCounts = useMemo(() => Object.keys(LIB.fam).map((f) => [f, base.filter((i) => i.fam.includes(f)).length] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]), [base]);
  const list = useMemo(() => base.filter((i) => !lay || i.fam.includes(lay)), [base, lay]);
  const best = res ? res.best.filter((i) => inTab(i, tab) && (!lay || i.fam.includes(lay)) && (!cat || i.cat === cat)) : [];
  const similar = res ? res.similar.filter((i) => inTab(i, tab)).slice(0, 20) : [];
  const home = !res && tab === "all" && !lay && !cat;
  const current = [...best, ...similar].length ? [...best, ...similar] : list;

  // the deck in the hero: a few winners that shuffle by themselves
  const deck = useMemo(() => ORDER.filter(isWinner).slice(0, 5), []);
  const [top, setTop] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => { if (hold) return; const t = setInterval(() => setTop((x) => (x + 1) % deck.length), 2800); return () => clearInterval(t); }, [hold, deck.length]);
  // the wall shows a page at a time
  const PAGE = 40;
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [tab, lay, cat, q]);
  const wall = useMemo(() => [...ORDER].sort((a, b) => Number(isWinner(b)) - Number(isWinner(a))), []);
  const scroller = useRef<HTMLDivElement>(null);
  const slide = (d: number) => scroller.current?.scrollBy({ left: d * scroller.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="tl">
      <SiteNav active="templates" />

      <section className="tl-hero">
        <div className="tl-wrap tl-hero-in">
          <div className="tl-hero-l">
            <p className="tl-hand">the swipe file · real winning ads</p>
            <h1>{statics.length} winning statics. <em>Pick one. Make it yours.</em></h1>
            <p className="tl-sub">Search by what the ad looks like. Burrow finds it even when you don't know what it's called.</p>
            <form className="tl-search" role="search" onSubmit={(e) => { e.preventDefault(); jump(); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <label className="sr" htmlFor="tl-q">Search statics</label>
              <input id="tl-q" ref={qRef} type="search" autoComplete="off" placeholder={`Try “${HINTS[hint]}”`} value={q} onChange={(e) => { setQ(e.target.value); setOpen(null); }} />
              {q && <button type="button" className="x" aria-label="Clear search" onClick={() => setQ("")}>✕</button>}
              <button className="go" type="submit">Search</button>
            </form>
            <div className="tl-try"><span>Try</span>{HINTS.slice(0, 5).map((h) => <button key={h} type="button" onClick={() => { setQ(h); setOpen(null); jump(); }}>{h}</button>)}</div>
          </div>
          <div className="tl-deck" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
            {deck.map((it, i) => {
              const pos = (i - top + deck.length) % deck.length;
              return (
                <button key={it.id} type="button" className="tl-dk" style={{ ["--p" as string]: pos, zIndex: deck.length - pos }} onClick={() => (pos ? setTop(i) : setOpen(it.id))} aria-label={pos ? `Show ${it.name}` : `Preview ${it.name}`} tabIndex={pos ? -1 : 0}>
                  <img src={thumbSrc(it.id)} width={it.w} height={it.h} alt="" />
                  {!pos && <span className="tl-dk-cap"><b>{it.name}</b><small>{famLabel(it.fam[0])}</small></span>}
                </button>
              );
            })}
            <span className="tl-sticker" aria-hidden="true">★ ran the<br />longest</span>
          </div>
        </div>
      </section>

      <div className="tl-bar">
        <div className="tl-wrap">
          <div className="tl-tabs" role="tablist" aria-label="Collections">
            {TABS.map(([t, l]) => (
              <button key={t} role="tab" aria-selected={tab === t} className={"tl-tab" + (tab === t ? " on" : "")} onClick={() => go({ tab: t, q })}>
                {t in STAGE && <i style={{ ["--c" as string]: STAGE[t as Stage].c }} />}{l}<small>{t === "category" ? CATS.length : statics.filter((i) => inTab(i, t)).length}</small>
              </button>
            ))}
          </div>
          <div className="tl-lay" aria-label="Layouts">
            <button className={"tl-chip" + (!lay ? " on" : "")} onClick={() => setLay("")}>All layouts</button>
            {layCounts.map(([f, n]) => <button key={f} className={"tl-chip" + (lay === f ? " on" : "")} onClick={() => { setLay(lay === f ? "" : f); jump(); }}>{famLabel(f)}<small>{n}</small></button>)}
          </div>
        </div>
      </div>

      <main className="tl-wrap tl-main" ref={mainRef}>
        {res ? (
          best.length ? (
            <>
              <div className="tl-rh"><h2>{best.length} {best.length === 1 ? "static looks" : "statics look"} like “{q.trim()}”</h2><button className="tl-clear" onClick={() => setQ("")}>Clear search ✕</button></div>
              {!!res.fams.length && <div className="tl-means">Showing layouts like {res.fams.map((f) => <span key={f}>{famLabel(f)}</span>)}</div>}
              <Wall items={best} shown={shown} more={() => setShown((n) => n + PAGE)} onOpen={setOpen} />
              {!!similar.length && <div className="tl-sim"><h3>Similar layouts</h3><p>Not an exact match, but built the same way.</p><Wall items={similar} shown={99} more={() => {}} onOpen={setOpen} /></div>}
            </>
          ) : (
            <div className="tl-empty">
              <h2>Nothing looks like “{q.trim()}” yet</h2>
              <p>Try describing what's in the ad: a chat, a price, two pictures side by side.</p>
              <div className="tl-try">{HINTS.slice(0, 7).map((h) => <button key={h} onClick={() => setQ(h)}>{h}</button>)}</div>
            </div>
          )
        ) : home ? (
          <>
            <section className="tl-looks">
              <div className="tl-sh"><div><h2>Pick a look</h2><p>Don't know the name? Pick what the ad looks like.</p></div>
                <div className="tl-sh-r"><button className="tl-arr" onClick={() => slide(-1)} aria-label="Scroll left">←</button><button className="tl-arr" onClick={() => slide(1)} aria-label="Scroll right">→</button></div></div>
              <div className="tl-strip" ref={scroller}>{FEATURED.map((f) => { const its = ORDER.filter((i) => i.fam.includes(f)).sort((a, b) => Number(b.fam[0] === f) - Number(a.fam[0] === f)); return <Fan key={f} label={famLabel(f)} items={its} onClick={() => go({ lay: f })} />; })}</div>
            </section>
            <div className="tl-cats"><span>Brands like yours</span>{CATS.map((c) => <button key={c} className="tl-chip" onClick={() => go({ tab: "category", cat: c })}>{c}</button>)}</div>
            <div className="tl-rh"><h2>★ Winners first <span className="tl-n">· all {statics.length}</span></h2></div>
            <Wall items={wall} shown={shown} more={() => setShown((n) => n + PAGE)} onOpen={setOpen} />
          </>
        ) : tab === "category" && !cat ? (
          <>
            <div className="tl-rh"><h2>Pick your category</h2></div>
            <div className="tl-fans">{CATS.map((c) => <Fan key={c} label={c} items={ORDER.filter((i) => i.cat === c)} onClick={() => go({ tab: "category", cat: c })} />)}</div>
          </>
        ) : (
          <>
            <div className="tl-rh">
              <h2>{cat || (lay ? famLabel(lay) : TABS.find(([t]) => t === tab)![1])} <span className="tl-n">· {list.length}</span></h2>
              <button className="tl-clear" onClick={() => go({})}>Show everything ✕</button>
            </div>
            {tab in STAGE && !lay && <p className="tl-line">{STAGE[tab as Stage].line}</p>}
            <Wall items={list} shown={shown} more={() => setShown((n) => n + PAGE)} onOpen={setOpen} />
          </>
        )}
      </main>

      <section className="tl-end">
        <div className="tl-wrap tl-end-in">
          <div><h2>Found one you like?</h2><p>Open it and tap “Make my version”. Burrow copies the layout with your product, price and brand colours.</p></div>
          <Link className="tl-btn sm" href="/make">Make my first ad →</Link>
        </div>
        <small className="tl-wrap">Examples are real ads from other brands, shown for their layout. Your ad uses your own product, words and brand.</small>
      </section>
      <SiteFooter />

      {open && <Preview id={open} list={current} onClose={() => setOpen(null)} onGo={setOpen} onLay={(f) => go({ lay: f })} onCat={(c) => go({ tab: "category", cat: c })} />}
    </div>
  );
}

function Card({ it, onOpen }: { it: StaticAd; onOpen: (id: string) => void }) {
  const st = STAGE[it.stage];
  return (
    <button className="tl-card" onClick={() => onOpen(it.id)} aria-label={`Preview ${it.name}`}>
      <span className="tl-img" style={{ ["--c" as string]: st.c }}>
        <img loading="lazy" src={thumbSrc(it.id)} width={it.w} height={it.h} alt="" />
        <span className="tl-pill">{st.label}</span>
        {isWinner(it) && <span className="tl-win">★</span>}
        <span className="tl-over"><b>Make my version →</b></span>
      </span>
      <span className="tl-cap"><b>{it.name}</b><small>{famLabel(it.fam[0])}</small></span>
    </button>
  );
}
// a masonry wall, a page at a time
function Wall({ items, shown, more, onOpen }: { items: StaticAd[]; shown: number; more: () => void; onOpen: (id: string) => void }) {
  const left = items.length - shown;
  return (
    <>
      <div className="tl-wall">{items.slice(0, shown).map((it) => <Card key={it.id} it={it} onOpen={onOpen} />)}</div>
      {left > 0 && <div className="tl-moreb"><button className="tl-more" onClick={more}>Show {Math.min(left, 40)} more <small>· {left} left</small></button></div>}
    </>
  );
}
// three statics fanned out like cards in a hand; they spread on hover
function Fan({ label, items, onClick }: { label: string; items: StaticAd[]; onClick: () => void }) {
  if (!items.length) return null;
  return (
    <button className="tl-fan" onClick={onClick}>
      <span className="tl-fan-c">{items.slice(0, 3).map((i, k) => <img key={i.id} src={thumbSrc(i.id)} alt="" style={{ ["--k" as string]: k - 1 }} loading="lazy" />)}</span>
      <b>{label}</b><small>{items.length} {items.length === 1 ? "static" : "statics"}</small>
    </button>
  );
}

function Preview({ id, list, onClose, onGo, onLay, onCat }: { id: string; list: StaticAd[]; onClose: () => void; onGo: (id: string) => void; onLay: (f: string) => void; onCat: (c: string) => void }) {
  const it = statics.find((x) => x.id === id)!;
  const st = STAGE[it.stage];
  const like = useMemo(() => similarTo(it, 8), [it]);
  const idx = list.findIndex((x) => x.id === id);
  const prev = idx >= 0 ? list[(idx - 1 + list.length) % list.length] : null, next = idx >= 0 ? list[(idx + 1) % list.length] : null;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight" && next) onGo(next.id); if (e.key === "ArrowLeft" && prev) onGo(prev.id); };
    addEventListener("keydown", k); document.documentElement.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.documentElement.style.overflow = ""; };
  }, [onClose, onGo, next, prev]);
  return (
    <div className="tl-modal" role="dialog" aria-modal="true" aria-label={it.name} onClick={onClose}>
      <div className="tl-dlg" onClick={(e) => e.stopPropagation()}>
        <button className="tl-x" onClick={onClose} aria-label="Close">✕</button>
        <div className="tl-dprev"><img key={it.id} src={fullSrc(it.id)} width={it.w} height={it.h} alt={it.name} /></div>
        <div className="tl-dinfo">
          <div className="tl-tags"><span className="tl-pill" style={{ ["--c" as string]: st.c }}>{st.label} · {st.short}</span>{isWinner(it) && <span className="tl-win">★ Top winner</span>}</div>
          <h2>{it.name}</h2>
          <h3>Why it works</h3>
          <p>{it.why}</p>
          <h3>Layout</h3>
          <div className="tl-chips">
            {it.fam.map((f) => <button key={f} className="tl-chip" onClick={() => onLay(f)}>{famLabel(f)}</button>)}
            {it.cat && <button className="tl-chip" onClick={() => onCat(it.cat)}>{it.cat}</button>}
          </div>
          <Link className="tl-btn" href={`/make?ref=${it.id}`}>Make my version →</Link>
          <p className="tl-fine">Opens the maker with this layout. Your product, words and brand go in; theirs stay out.</p>
          {!!like.length && <><h3>More like this</h3><div className="tl-like">{like.map((x) => <button key={x.id} onClick={() => onGo(x.id)} aria-label={x.name}><img src={thumbSrc(x.id)} alt="" /></button>)}</div></>}
          {prev && next && list.length > 1 && <div className="tl-nav2"><button onClick={() => onGo(prev.id)}>← {prev.name}</button><button onClick={() => onGo(next.id)}>{next.name} →</button></div>}
        </div>
      </div>
    </div>
  );
}
