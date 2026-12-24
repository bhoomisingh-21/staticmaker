"use client";
// Client pieces shared by the free AI tools: running a tool with a live research checklist,
// the "sign in to keep going" card, sources, copy buttons and image upload.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function useToolRun<T>(slug: string, steps: string[]) {
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState("");
  const [needSignin, setNeedSignin] = useState(false);
  const [res, setRes] = useState<T | null>(null);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 3400);
    return () => clearInterval(t);
  }, [busy, steps.length]);
  async function run(body: object) {
    if (busy) return;
    setBusy(true); setStep(0); setErr(""); setNeedSignin(false); setRes(null);
    try {
      const r = await fetch(`/api/tools/${slug}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401 && j.error === "signin") { setNeedSignin(true); return; }
      if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
      setRes(j as T);
      setTimeout(() => document.getElementById("tool-out")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return { run, busy, step, err, needSignin, res };
}

export function Steps({ steps, step, note = "Real Google searches take 20 to 40 seconds. Worth it." }: { steps: string[]; step: number; note?: string }) {
  return (
    <div className="tl-panel hg-live">
      <p className="tl-hand">working on it…</p>
      <ol className="hg-steps">{steps.map((s, i) => <li key={s} className={i < step ? "done" : i === step ? "now" : ""}><i />{s}</li>)}</ol>
      <p className="tl-fine">{note}</p>
    </div>
  );
}

export function Gate({ slug }: { slug: string }) {
  return (
    <div className="tl-panel hg-gate">
      <span className="hg-gate-e" aria-hidden="true">🐰</span>
      <h2>That was your free run.</h2>
      <p>Log in or sign up with Google to keep going. Still free.</p>
      <Link className="tl-btn" href={`/signin?next=/tools/${slug}`}>Sign in to continue →</Link>
    </div>
  );
}

export function Sources({ sources, searches = [], offline }: { sources: { title: string; url: string }[]; searches?: string[]; offline?: boolean }) {
  if (offline) return <p className="tl-fine hg-src">Google search was busy, so this one was written from general knowledge, not live research. Run it again later for researched results.</p>;
  if (!sources.length) return null;
  return (
    <details className="tl-panel hg-src">
      <summary>Sources it read ({sources.length})</summary>
      <ul>{sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a></li>)}</ul>
      {!!searches.length && <p className="tl-fine">Searched: {searches.join(" · ")}</p>}
    </details>
  );
}

export function Copy({ text, label = "Copy", className = "kc" }: { text: string; label?: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" className={className} onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1200); })}>{ok ? "Copied ✓" : label}</button>;
}

// A picked image, shrunk to a JPEG data URL (max side `max`), so uploads stay small
export async function shrinkImage(file: File, max = 1024): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.86);
  } finally { URL.revokeObjectURL(url); }
}

export function ImageDrop({ value, onChange, label, hint }: { value: string; onChange: (v: string) => void; label: string; hint: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState("");
  async function take(f?: File | null) {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return setErr("Use a JPG, PNG or WebP image.");
    setErr(""); try { onChange(await shrinkImage(f)); } catch { setErr("Couldn't read that image. Try another."); }
  }
  return (
    <div className="tl-f">
      <span>{label}</span>
      <div className={"kd" + (over ? " over" : "") + (value ? " has" : "")} onClick={() => ref.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") ref.current?.click(); }}>
        {value ? <><img src={value} alt="Your upload" /><button type="button" className="kd-x" onClick={(e) => { e.stopPropagation(); onChange(""); }}>Remove</button></> : <><b>📎 Drop an image or tap to upload</b><small>{hint}</small></>}
      </div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      {err && <small className="kd-err">{err}</small>}
    </div>
  );
}

// Download any part of the page as a PNG (used for the mood board and the mind map)
export async function downloadPng(el: HTMLElement | null, name: string) {
  if (!el) return;
  const { toPng } = await import("html-to-image");
  const url = await toPng(el, { pixelRatio: 2, backgroundColor: "#ffffff", cacheBust: true });
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
}

export const LANGS = [{ id: "en", label: "English" }, { id: "hl", label: "Hinglish" }, { id: "hi", label: "हिंदी" }];
export function Seg({ value, set, items }: { value: string; set: (v: string) => void; items: { id: string; label: string }[] }) {
  return <div className="tl-seg">{items.map((x) => <button type="button" key={x.id} className={value === x.id ? "on" : ""} onClick={() => set(x.id)}>{x.label}</button>)}</div>;
}
