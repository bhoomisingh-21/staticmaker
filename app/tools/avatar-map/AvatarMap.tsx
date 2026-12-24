"use client";
// Customer avatar mind map: the avatar in the middle, 8 researched branches around it, hooks inside each branch.
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Copy, Gate, LANGS, Seg, Sources, Steps, downloadPng, useToolRun } from "@/components/tools/kit";
import { AV_BRANCHES, type AvatarOne, type AvatarResult } from "@/lib/tools/types";

const TINTS = ["#FFE07A", "#CFEFFF", "#FFC2E2", "#D6F5E3"];

export default function AvatarMap() {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const [price, setPrice] = useState("");
  const [lang, setLang] = useState("en");
  const [saving, setSaving] = useState(false);
  const [pick, setPick] = useState(0);
  const steps = ["Searching Google for products like yours", "Reading reviews and Reddit threads", "Finding 4 different kinds of buyers", "Building each customer's day", "Mapping fears, goals and objections", "Collecting the words they use", "Writing hooks for every branch"];
  const t = useToolRun<AvatarResult>("avatar-map", steps);
  const map = useRef<HTMLDivElement>(null);

  return (
    <div className="av-page">
      <form className="tl-panel av-form" onSubmit={(e) => { e.preventDefault(); setPick(0); if (product.trim().length >= 3) t.run({ product, audience, price, lang }); }}>
        <label className="tl-f"><span>What are you selling?</span><input value={product} maxLength={400} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. Ergonomic office chair for long WFH days" /></label>
        <label className="tl-f"><span>Who do you think buys it? <small>optional</small></span><input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g. software engineers, 25–35" /></label>
        <label className="tl-f"><span>Price <small>optional</small></span><input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. ₹12,999" /></label>
        <div className="tl-f"><span>Hooks in</span><Seg value={lang} set={setLang} items={LANGS} /></div>
        <button className="tl-btn" type="submit" disabled={t.busy || product.trim().length < 3}>{t.busy ? "Researching…" : "🧠 Map my customer"}</button>
      </form>

      <section id="tool-out" aria-live="polite">
        {t.busy && <Steps steps={steps} step={t.step} />}
        {t.needSignin && <Gate slug="avatar-map" />}
        {t.err && <p className="tl-err" role="alert">{t.err}</p>}
        {!t.busy && !t.res && !t.needSignin && !t.err && <Preview />}
        {t.res && (
          <>
            <div className="au-tabs av-tabs" role="tablist">
              {t.res.avatars.map((x, i) => <button key={i} role="tab" aria-selected={pick === i} className={pick === i ? "on" : ""} style={{ ["--c" as string]: TINTS[i % 4] }} onClick={() => setPick(i)}><i>{x.avatar.emoji}</i><span><b>{x.kind}</b><small>{x.avatar.name}, {x.avatar.age}</small></span></button>)}
            </div>
            {t.res.avatars[pick]?.why && <p className="av-why">🔎 {t.res.avatars[pick].why}</p>}
            <div className="mb-bar"><p className="tl-hand">tap a branch for hooks</p><button className="tl-btn" disabled={saving} onClick={async () => { setSaving(true); try { await downloadPng(map.current, `burrow-customer-${pick + 1}.png`); } finally { setSaving(false); } }}>{saving ? "Saving…" : "⬇ Download this map"}</button></div>
            {t.res.avatars[pick] && <MindMap key={pick} r={t.res.avatars[pick]} innerRef={map} />}
            <Sources sources={t.res.sources} searches={t.res.searches} offline={t.res.offline} />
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
  // Curved lines from the avatar to each branch, redrawn when the layout changes
  const draw = useCallback(() => {
    const box = innerRef.current?.getBoundingClientRect(), c = center.current?.getBoundingClientRect();
    if (!box || !c || innerWidth < 900) return setLines([]);
    const cx = c.left + c.width / 2 - box.left, cy = c.top + c.height / 2 - box.top;
    setLines(AV_BRANCHES.map((b) => {
      const n = nodes.current[b.id]?.getBoundingClientRect(); if (!n) return "";
      const x = Math.min(Math.max(cx, n.left - box.left), n.right - box.left), y = Math.min(Math.max(cy, n.top - box.top), n.bottom - box.top);
      const mx = (cx + x) / 2, my = (cy + y) / 2;
      return `M${cx},${cy} Q${mx + (y - cy) * 0.12},${my - (x - cx) * 0.12} ${x},${y}`;
    }));
  }, [innerRef]);
  useLayoutEffect(() => { draw(); }, [draw, open]);
  useEffect(() => { addEventListener("resize", draw); return () => removeEventListener("resize", draw); }, [draw]);
  const a = r.avatar;
  return (
    <div className="av-map" ref={innerRef}>
      <svg className="av-lines" aria-hidden="true">{lines.map((d, i) => d && <path key={i} d={d} style={{ stroke: AV_BRANCHES[i].color }} />)}</svg>
      <div className="av-center" ref={center}>
        <span className="av-face">{a.emoji}</span>
        <h3>{a.name}, {a.age}</h3>
        <p className="av-meta">{a.job} · {a.city}</p>
        <p className="av-line">{a.line}</p>
        <q>{a.quote}</q>
      </div>
      {AV_BRANCHES.map((b, i) => {
        const br = r.branches[b.id];
        if (!br?.items.length) return null;
        return (
          <div key={b.id} className={"av-node n" + i + (open === b.id ? " open" : "")} ref={(el) => { nodes.current[b.id] = el; }} style={{ ["--c" as string]: b.color }}>
            <button className="av-nh" onClick={() => setOpen(open === b.id ? null : b.id)} aria-expanded={open === b.id}><i>{b.emoji}</i>{b.title}<span>{open === b.id ? "−" : "+"}</span></button>
            <ul>{br.items.map((x) => <li key={x}>{x}</li>)}</ul>
            {open === b.id && !!br.hooks.length && (
              <div className="av-hooks"><b>Hooks from this branch</b>{br.hooks.map((h) => <div key={h}><span>“{h}”</span><Copy text={h} label="⧉" className="kc tiny" /><Link href={`/make?hook=${encodeURIComponent(h)}`}>→</Link></div>)}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Preview() {
  return (
    <div className="tl-panel av-preview">
      <p className="tl-hand">what you get</p>
      <div className="av-ghost" aria-hidden="true">
        <span className="c">🙂</span>
        {AV_BRANCHES.map((b, i) => <span key={b.id} className={"g" + i} style={{ background: b.color }}>{b.emoji} {b.title}</span>)}
      </div>
      <p>Four different kinds of buyers for your product (not just the one you thought of), each built from real reviews: their day, what they want, what scares them, why they'd say no, where they scroll, the words they use, what makes them buy and who they trust. Every branch comes with ad hooks.</p>
    </div>
  );
}
