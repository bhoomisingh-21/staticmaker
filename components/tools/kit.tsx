"use client";
// Client pieces shared by the free tools: number fields, remembered forms, running an AI tool with its
// progress list, the "sign in to keep going" card, sources, copy buttons and image upload.
import { track } from "@/lib/client/track";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Cooking, Mood } from "./Bunny";
import Icon from "./Icon";

// Form values that survive a refresh or the trip to sign-in and back (this browser only)
export function useDraft<T extends object>(key: string, start: T) {
  const [v, setV] = useState<T>(start);
  const ready = useRef(false);
  useEffect(() => {
    try {
      const old = JSON.parse(localStorage.getItem("bt_f_" + key) || "null");
      if (old && typeof old === "object") setV((s) => Object.fromEntries(Object.entries(s).map(([k, d]) => [k, typeof old[k] === typeof d && Array.isArray(old[k]) === Array.isArray(d) ? old[k] : d])) as T);
    } catch { /* private mode */ }
  }, [key]);
  useEffect(() => {
    if (!ready.current) { ready.current = true; return; } // don't save over the old draft before it's read
    try { localStorage.setItem("bt_f_" + key, JSON.stringify(v)); } catch { /* private mode */ }
  }, [key, v]);
  const set = <K extends keyof T>(k: K, x: T[K]) => setV((o) => ({ ...o, [k]: x }));
  return { v, set, setAll: setV };
}

// A number box you can clear and type in freely. Shows the typed text while focused, the clean value after.
export function Num({ label, help, value, onChange, pre = "", suf = "", max = 1e9, digits = 2 }: { label: string; help?: string; value: number; onChange: (n: number) => void; pre?: string; suf?: string; max?: number; digits?: number }) {
  const [text, setText] = useState<string | null>(null);
  const clean = Number.isFinite(value) ? String(+value.toFixed(digits)) : "";
  return (
    <label className="nf">
      <span className="nf-l">{label}</span>
      <span className="nf-in">{pre && <i>{pre}</i>}<input inputMode="decimal" autoComplete="off" value={text ?? clean} onFocus={(e) => { const el = e.currentTarget; requestAnimationFrame(() => { if (document.activeElement === el) el.select(); }); /* select() steals focus back if they already moved on */ }} onBlur={() => setText(null)}
        onChange={(e) => { const t = e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); const n = Math.min(max, +t || 0); setText(+t > max ? String(max) : t); onChange(n); }} />{suf && <i>{suf}</i>}</span>
      {help && <small>{help}</small>}
    </label>
  );
}

export function useToolRun<T extends { offline?: boolean }>(slug: string, steps: string[]) {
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
  const show = () => setTimeout(() => document.getElementById("tool-out")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  async function run(body: object) {
    if (busy) return;
    setBusy(true); setStep(0); setErr(""); setNeedSignin(false); setRes(null);
    const top = document.getElementById("tool-out")?.getBoundingClientRect().top ?? 0;
    if (innerWidth < 1060 || top < 60) show(); // bring the cooking bunny into view
    try {
      const r = await fetch(`/api/tools/${slug}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
      if (!r) throw new Error("Couldn't connect. Check your internet and try again.");
      const j = await r.json().catch(() => ({}));
      if (r.status === 401 && j.error === "signin") { setNeedSignin(true); return; }
      if (!r.ok) throw new Error(j.error || (r.status === 504 ? "That took too long. Please try again." : "Something went wrong. Please try again."));
      setRes(j as T);
      track("use_tool", { tool: slug });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); show(); }
  }
  return { run, busy, step, err, needSignin, res };
}

export function Steps({ steps, step }: { steps: string[]; step: number }) {
  return (
    <div className="tl-panel cook">
      <Cooking step={step} />
      <div role="status"><h2>Cooking it up</h2>
      <ol className="st">{steps.map((s, i) => <li key={s} className={i < step ? "done" : i === step ? "now" : ""}><i aria-hidden="true" />{s}</li>)}</ol>
      <p className="tl-fine">Usually takes 15 to 40 seconds. Keep this tab open.</p></div>
    </div>
  );
}

export function Gate({ slug, title = "Sign in to keep going" }: { slug: string; title?: string }) {
  return (
    <div className="tl-panel tl-gate">
      <Mood mood="ok" />
      <div><h2>{title}</h2>
      <p>The free runs without an account are used up on this browser or network. Sign in with Google or an email code. It stays free, and what you typed is saved.</p>
      <Link className="tl-btn" href={`/signin?next=/tools/${slug}`}>Sign in</Link></div>
    </div>
  );
}

// What a tool gives you, shown before the first run
export function WhatYouGet({ items, children }: { items: [string, string][]; children?: React.ReactNode }) {
  return <div className="tl-empty"><h2>What you get</h2><dl>{items.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>{children}</div>;
}

// Goes ABOVE the results: nobody should mistake an unresearched answer for research
export function NotResearched({ offline }: { offline?: boolean }) {
  return offline ? <p className="tl-warn" role="note"><b>Google search didn't run this time.</b> These are ideas from the AI's general knowledge, not findings. Check them, or run it again.</p> : null;
}

export function Sources({ sources, searches = [] }: { sources: { title: string; url: string }[]; searches?: string[] }) {
  if (!sources.length && !searches.length) return null;
  return (
    <details className="tl-src">
      <summary>{sources.length ? `Sources (${sources.length})` : "What it searched"}</summary>
      {!!sources.length && <ul>{sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a></li>)}</ul>}
      {!!searches.length && <p className="tl-fine">Searched: {searches.join(" · ")}</p>}
    </details>
  );
}

export function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [ok, setOk] = useState("");
  const say = (s: string) => { setOk(s); setTimeout(() => setOk(""), 1400); };
  return <button type="button" className="kc" onClick={() => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => say("Copied"), () => say("Couldn't copy"))}>{ok || label}</button>;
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
      <div className={"kd" + (over ? " over" : "") + (value ? " has" : "")} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }}>
        {value
          ? <><img src={value} alt="Your upload" /><button type="button" className="kc" onClick={() => onChange("")}>Remove</button></>
          : <button type="button" className="kd-b" onClick={() => ref.current?.click()}><Icon name="upload" size={20} /><span><b>Upload or drop an image</b><small>{hint}</small></span></button>}
      </div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      {err && <small className="kd-err" role="alert">{err}</small>}
    </div>
  );
}

// Download any part of the page as a PNG (used for the avatar map)
export async function downloadPng(el: HTMLElement | null, name: string) {
  if (!el) return;
  const { toPng } = await import("html-to-image");
  const url = await toPng(el, { pixelRatio: 2, backgroundColor: "#F7F5F3", cacheBust: true, filter: (n) => !(n instanceof HTMLElement && n.matches("button,a")) });
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
}

export const LANGS = [{ id: "en", label: "English" }, { id: "hl", label: "Hinglish" }, { id: "hi", label: "हिंदी" }];
export function Seg({ value, set, items, label }: { value: string; set: (v: string) => void; items: { id: string; label: string }[]; label: string }) {
  return <div className="tl-seg" role="group" aria-label={label}>{items.map((x) => <button type="button" key={x.id} aria-pressed={value === x.id} onClick={() => set(x.id)}>{x.label}</button>)}</div>;
}
