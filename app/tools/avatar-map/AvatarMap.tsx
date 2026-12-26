"use client";
// Customer avatar map: the buyer in the middle, 8 branches around them, hooks inside each branch.
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Copy, Gate, LANGS, NotResearched, Seg, Sources, Steps, WhatYouGet, downloadPng, useDraft, useToolRun } from "@/components/tools/kit";
import Icon from "@/components/tools/Icon";
import { Tabs } from "../audience-generator/AudienceGen";
import { AV_BRANCHES, type AvatarOne, type AvatarResult } from "@/lib/tools/types";

export default function AvatarMap() {
  const { v: f, set, setAll } = useDraft("avatar", { product: "", audience: "", price: "", lang: "en" });
  const [saving, setSaving] = useState(""); // "" | "busy" | an error
  const [pick, setPick] = useState(0);
  const steps = ["Searching Google for products like yours", "Looking for reviews and discussions", "Finding 4 different buyers", "Mapping fears, goals and objections", "Collecting the words they use", "Writing hooks for every branch"];
  const t = useToolRun<AvatarResult>("avatar-map", steps);
  const map = useRef<HTMLDivElement>(null);
  const can = f.product.trim().length >= 3, a = t.res?.avatars[pick];

  return (
    <div className="av-page">
      <form className="tl-panel av-form" onSubmit={(e) => { e.preventDefault(); if (can) { setPick(0); t.run(f); } }}>
        <label className="tl-f"><span>What are you selling?</span><input value={f.product} maxLength={400} onChange={(e) => set("product", e.target.value)} placeholder="e.g. Ergonomic office chair for WFH" /></label>
        <label className="tl-f"><span>Who do you think buys it? <small>optional</small></span><input value={f.audience} maxLength={200} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. software engineers, 25–35" /></label>
        <label className="tl-f"><span>Price <small>optional</small></span><input value={f.price} maxLength={60} onChange={(e) => set("price", e.target.value)} placeholder="e.g. ₹12,999" /></label>
        <div className="tl-f"><span>Hooks in</span><Seg label="Hooks in" value={f.lang} set={(x) => set("lang", x)} items={LANGS} /></div>
        <div className="av-go"><button className="tl-btn" type="submit" disabled={t.busy || !can}>{t.busy ? "Working…" : "Map my buyers"}</button>
          <button type="button" className="tl-ghost" onClick={() => setAll((o) => ({ ...o, product: "Ergonomic office chair for long WFH days", audience: "software engineers, 25–35", price: "₹12,999" }))}>Fill in an example</button></div>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="avatar-map" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !t.res && !t.needSignin && !t.err && <WhatYouGet items={[["4 buyers", "The one you named, plus three others who buy it for a different reason."], ["8 branches each", AV_BRANCHES.map((b) => b.title.toLowerCase()).join(", ") + "."], ["Hooks and an image", "Two ad hooks per branch, and each map downloads as a picture for your team."]]} />}
        {t.res && a && (
          <>
            <NotResearched offline={t.res.offline} />
            <Tabs items={t.res.avatars.map((x) => [x.kind, `${x.avatar.name}, ${x.avatar.age}`])} at={pick} set={setPick} />
            <div className="av-bar"><p>{a.why}</p><button type="button" className="tl-btn alt" disabled={saving === "busy"} onClick={async () => { setSaving("busy"); try { await downloadPng(map.current, `burrow-buyer-${pick + 1}.png`); setSaving(""); } catch { setSaving("Couldn't save the image. Take a screenshot instead."); } }}><Icon name="down" size={18} />{saving === "busy" ? "Saving…" : "Download map"}</button></div>
            {saving && saving !== "busy" && <p className="tl-err" role="alert">{saving}</p>}
            <MindMap key={pick} r={a} innerRef={map} />
            <Sources sources={t.res.sources} searches={t.res.searches} />
          </>
        )}
      </section>
    </div>
  );
}

function MindMap({ r, innerRef }: { r: AvatarOne; innerRef: React.RefObject<HTMLDivElement | null> }) {
  const [open, setOpen] = useState<string | null>(null);
  const [lines, setLines] = useState<string[]>([]);
  const center = useRef<HTMLDivElement>(null);
  const nodes = useRef<Record<string, HTMLElement | null>>({});
  // Curved lines from the buyer to each branch, redrawn when the layout changes
  const draw = useCallback(() => {
    const box = innerRef.current?.getBoundingClientRect(), c = center.current?.getBoundingClientRect();
    if (!box || !c || innerWidth <= 1060) return setLines([]);
    const cx = c.left + c.width / 2 - box.left, cy = c.top + c.height / 2 - box.top;
    setLines(AV_BRANCHES.map((b) => {
      const n = nodes.current[b.id]?.getBoundingClientRect(); if (!n) return "";
      const x = Math.min(Math.max(cx, n.left - box.left), n.right - box.left), y = Math.min(Math.max(cy, n.top - box.top), n.bottom - box.top);
      return `M${cx},${cy} L${x},${y}`;
    }));
  }, [innerRef]);
  useLayoutEffect(() => { draw(); }, [draw, open]);
  useEffect(() => { const ro = new ResizeObserver(draw); if (innerRef.current) ro.observe(innerRef.current); return () => ro.disconnect(); }, [draw, innerRef]);
  const a = r.avatar;
  return (
    <div className="av-map" ref={innerRef}>
      <svg className="av-lines" aria-hidden="true">{lines.map((d, i) => d && <path key={i} d={d} fill="none" stroke="#C9C0B8" strokeWidth={1.5} />)}</svg>
      <div className="av-center" ref={center}>
        <h2>{a.name}{a.age && `, ${a.age}`}</h2>
        <p className="av-meta">{[a.job, a.city].filter(Boolean).join(" · ")}</p>
        <p>{a.line}</p>
        {a.quote && <q>{a.quote.replace(/^["“”]+|["“”]+$/g, "")}</q>}
      </div>
      {AV_BRANCHES.map((b, i) => {
        const br = r.branches[b.id];
        if (!br?.items.length) return null;
        const on = open === b.id;
        return (
          <div key={b.id} className={"av-node n" + i} ref={(el) => { nodes.current[b.id] = el; }}>
            <h3>{b.title}</h3>
            <ul>{br.items.map((x) => <li key={x}>{x}</li>)}</ul>
            {!!br.hooks.length && <button type="button" className="av-t" onClick={() => setOpen(on ? null : b.id)} aria-expanded={on}>{on ? "Hide hooks" : `Show ${br.hooks.length} hook${br.hooks.length > 1 ? "s" : ""}`}<Icon name={on ? "minus" : "plus"} size={16} /></button>}
            {on && <div className="av-hooks">{br.hooks.map((h) => <div key={h}><p>“{h}”</p><Copy text={h} /><Link className="tl-link" href={`/make?hook=${encodeURIComponent(h)}`}>Make the ad →</Link></div>)}</div>}
          </div>
        );
      })}
    </div>
  );
}
