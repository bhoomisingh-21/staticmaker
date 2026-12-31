"use client";
// /lab/remix: a hidden test of "Remix this template". For 3 templates, the original next to what each image
// model makes with your real product (the template's picture redrawn with no words, then the exact words,
// labels and logo drawn on top in code), with what each picture really cost.
import { useEffect, useMemo, useRef, useState } from "react";
import { DIMS, fillSlots, fillWords, renderAd, templateById, type AdData, type Brand, type Product, type Size } from "@/lib/templates";
import { proxied, saveAs, shrink } from "@/lib/client/images";
import { cleanLogo } from "@/lib/client/segment";
import { fitText } from "@/lib/client/fitText";
import { toPng } from "html-to-image";
import type { PageProduct } from "@/lib/maker/productParse";

type Eng = "gpt-low" | "gpt-medium" | "gemini" | "flux";
const ENG: { id: Eng; label: string; guess: string }[] = [
  { id: "gpt-low", label: "GPT Image · low", guess: "about ₹1.5" },
  { id: "gpt-medium", label: "GPT Image · medium", guess: "about ₹4" },
  { id: "gemini", label: "Gemini Nano Banana 3 · 1K", guess: "about ₹3" },
  { id: "flux", label: "FLUX klein · Cloudflare", guess: "₹0 daily allowance" },
];
// The 3 test templates. Words for the Q&A suit any product (the library's own words were written for snacks).
const TPLS: { id: string; name: string; words?: Record<string, string> }[] = [
  { id: "w30", name: "Back in stock (photo-led)" },
  { id: "s103", name: "Q&A (photo-led)", words: {
    kick: "Let's talk about {product}.",
    q: "How is this different from\nthe usual ones out there?",
    b1: "Most look ordinary\nand end up in a drawer.\nNot {brand}.",
    b2: "Made to look as good\nas it works, so it\nearns a spot on\nyour desk.",
    b3: "Just a little joy,\nthoughtfully made\nin every detail.",
    cta: "Shop Now",
  } },
  { id: "c14", name: "Proof in three words (product on colour)", words: { head: "Retro look.\nWater-light glow.\nBluetooth sound." } },
];
type Cell = { busy?: boolean; image?: string; inr?: number; usd?: number; model?: string; how?: string; secs?: number; error?: string };
const key = (t: string, e: Eng) => t + ":" + e;
const shortName = (t: string) => t.split(/[|–—]/)[0].replace(/[™®]/g, "").replace(/\s+/g, " ").trim();

function Ad({ html, w, h, width, raw }: { html: string; w: number; h: number; width: number; raw?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!raw) fitText(ref.current); }, [html, raw]);
  const s = width / w;
  return (
    <div style={{ width, height: Math.round(h * s), overflow: "hidden", position: "relative", borderRadius: 8, background: "#eee" }}>
      <div ref={ref} className="lab-ad" style={{ width: w, height: h, zoom: s }} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

export default function RemixLab() {
  const [url, setUrl] = useState("https://minico.in/collections/vinyl-speakers/products/aqua-vinyl-speaker-1");
  const [p, setP] = useState<PageProduct | null>(null);
  const [pick, setPick] = useState<string[]>([]);
  const [brand, setBrand] = useState<Brand>({ name: "Brand", primary: "#1f6f78", second: "#bfe9ea", ink: "#111111", paper: "#ffffff" });
  const [msg, setMsg] = useState("");
  const [setup, setSetup] = useState<{ engines: Eng[]; owner: boolean; why: string } | null>(null);
  const [cells, setCells] = useState<Record<string, Cell>>({});
  const [words, setWords] = useState<Record<string, Record<string, string>>>({});
  const [rawView, setRawView] = useState(false);
  const W = 230;

  useEffect(() => { fetch("/api/lab/remix").then((r) => r.json()).then(setSetup).catch(() => setSetup({ engines: [], owner: false, why: "Couldn't reach the test service." })); }, []);

  async function load() {
    setMsg("Reading the product page…"); setP(null); setCells({});
    const r = await fetch("/api/product?url=" + encodeURIComponent(url)).catch(() => null);
    const j = r && (await r.json().catch(() => null));
    if (!r || !r.ok || !j?.images?.length) { setMsg(j?.error || "Couldn't read that page."); return; }
    setP(j); setPick(j.images.slice(0, 2)); setMsg("");
    const site = new URL(url).hostname;
    fetch("/api/brand?site=" + encodeURIComponent(site)).then((x) => (x.ok ? x.json() : null)).then(async (k) => {
      if (!k) return;
      const c: string[] = Array.isArray(k.colors) ? k.colors : [];
      const bright = c.slice(0, Math.max(0, c.length - 2));
      const logo = k.logo ? await cleanLogo(proxied(k.logo)).catch(() => "") : "";
      setBrand((b) => ({ ...b, name: k.name || j.brand || b.name, site: k.site, primary: bright[0] || b.primary, second: bright[1] || bright[0] || b.second, ink: c.length >= 2 ? c[c.length - 2] : b.ink, paper: c.length >= 1 ? c[c.length - 1] : b.paper, logo: logo || (k.logo ? proxied(k.logo) : undefined) }));
    }).catch(() => null);
    if (j.brand) setBrand((b) => ({ ...b, name: j.brand }));
  }

  const product: Product | null = p ? { name: shortName(p.title), image: proxied(pick[0] || p.images[0]), price: p.price, was: p.was } : null;
  const tplWords = useMemo(() => {
    if (!product) return {} as Record<string, Record<string, string>>;
    return Object.fromEntries(TPLS.map((t) => {
      const tpl = templateById("lib-" + t.id)!;
      const base = fillWords(tpl, "en", product, brand);
      return [t.id, { ...base, ...(t.words ? fillSlots(t.words, { ...product, name: product.name.split(" ").slice(0, 2).join(" ") }, brand) : {}), ...(words[t.id] || {}) }];
    }));
  }, [product?.name, product?.price, brand, words]); // eslint-disable-line react-hooks/exhaustive-deps

  async function run(tplId: string, e: Eng) {
    if (!p) return;
    const k = key(tplId, e);
    setCells((c) => ({ ...c, [k]: { busy: true } }));
    try {
      const refs = await Promise.all(pick.slice(0, 3).map((src) => shrink(proxied(src), 1024, 0.88)));
      const r = await fetch("/api/lab/remix", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tpl: tplId, engine: e, refs, product: shortName(p.title) }) });
      const j = await r.json().catch(() => ({ error: "No answer." }));
      setCells((c) => ({ ...c, [k]: r.ok ? j : { error: j.error || "Failed." } }));
    } catch (err) { setCells((c) => ({ ...c, [k]: { error: String((err as Error).message || err) } })); }
  }
  const live = ENG.filter((e) => setup?.engines.includes(e.id));
  const runAll = () => TPLS.forEach((t) => live.forEach((e) => run(t.id, e.id)));
  const spent = Object.values(cells).reduce((a, c) => a + (c.inr || 0), 0);

  async function download(tplId: string, e: Eng) {
    const c = cells[key(tplId, e)], tpl = templateById("lib-" + tplId);
    if (!c?.image || !tpl || !product) return;
    const size = (tpl.size || "4:5") as Size, [w, h] = DIMS[size];
    const box = document.createElement("div");
    box.style.cssText = `position:fixed;left:-99999px;top:0;width:${w}px;height:${h}px`;
    box.className = (document.querySelector(".lab-root") as HTMLElement)?.parentElement?.className || "";
    box.innerHTML = renderAd(tpl, { brand, product, remix: c.image, t: tplWords[tplId], lang: "en" }, size);
    document.body.appendChild(box);
    await fitText(box);
    const png = await toPng(box.firstElementChild as HTMLElement, { width: w, height: h, pixelRatio: 1 }).catch(() => "");
    box.remove();
    if (png) saveAs(png, `${tplId}-${e}.png`);
  }

  return (
    <div className="lab-root" style={{ font: "15px/1.45 system-ui, sans-serif", padding: 24, maxWidth: 1500, margin: "0 auto", color: "#111" }}>
      <h1 style={{ fontSize: 24, margin: "0 0 4px" }}>Remix this template · test</h1>
      <p style={{ margin: "0 0 16px", color: "#555" }}>Each picture is the template&apos;s own picture redrawn by an image model with your real product and no words. The words, labels and logo are then drawn on top in code, so they are always exact. Every run spends money on this site&apos;s keys; the real cost of each picture shows under it.</p>
      {setup && !setup.owner && <p style={{ background: "#fff3cd", padding: 10, borderRadius: 8 }}>{setup.why}</p>}
      {setup && setup.owner && !live.length && <p style={{ background: "#fff3cd", padding: 10, borderRadius: 8 }}>No image model is set up on this site (OPENAI_API_KEY or GEMINI_API_KEY).</p>}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input value={url} onChange={(e) => setUrl(e.target.value)} style={{ flex: 1, padding: "8px 10px", border: "1px solid #ccc", borderRadius: 8 }} aria-label="Product page" />
        <button onClick={load} style={btn}>Load product</button>
      </div>
      {msg && <p>{msg}</p>}
      {p && <>
        <p style={{ margin: "8px 0 6px" }}><b>{shortName(p.title)}</b> · ₹{p.price} · tap up to 3 photos to send (the first is the main one)</p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          {p.images.map((src) => {
            const i = pick.indexOf(src);
            return <button key={src} onClick={() => setPick((x) => (x.includes(src) ? x.filter((y) => y !== src) : [...x, src].slice(-3)))} style={{ position: "relative", padding: 0, border: i >= 0 ? "3px solid #1f6feb" : "3px solid transparent", borderRadius: 8, background: "none", cursor: "pointer" }} aria-label="Use this photo">
              <img src={proxied(src)} alt="" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 5, display: "block" }} />
              {i >= 0 && <span style={{ position: "absolute", top: 2, left: 2, background: "#1f6feb", color: "#fff", borderRadius: 99, fontSize: 11, padding: "0 6px" }}>{i + 1}</span>}
            </button>;
          })}
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 18, flexWrap: "wrap" }}>
          <button onClick={runAll} style={{ ...btn, background: "#111", color: "#fff" }} disabled={!live.length || !pick.length}>Run all {TPLS.length * live.length} pictures</button>
          <label><input type="checkbox" checked={rawView} onChange={(e) => setRawView(e.target.checked)} /> Show the model&apos;s picture only (no words on top)</label>
          <span style={{ color: "#555" }}>Spent so far: <b>₹{spent.toFixed(2)}</b></span>
        </div>
        {TPLS.map((t) => {
          const tpl = templateById("lib-" + t.id); if (!tpl || !product) return null;
          const size = (tpl.size || "4:5") as Size, [w, h] = DIMS[size];
          return (
            <section key={t.id} style={{ borderTop: "1px solid #ddd", padding: "16px 0" }}>
              <h2 style={{ fontSize: 18, margin: "0 0 10px" }}>{t.name}</h2>
              <div style={{ display: "flex", gap: 14, overflowX: "auto", alignItems: "flex-start" }}>
                <figure style={fig}>
                  <img src={`/statics/full/${t.id}.webp`} alt="The original template" style={{ width: W, borderRadius: 8, display: "block" }} />
                  <figcaption style={cap}><b>The template</b></figcaption>
                </figure>
                {live.map((e) => {
                  const c = cells[key(t.id, e.id)] || {};
                  const data: AdData | null = c.image ? { brand, product, remix: c.image, t: tplWords[t.id], lang: "en" } : null;
                  return (
                    <figure key={e.id} style={fig}>
                      {data ? <Ad html={rawView ? `<img src="${c.image}" style="width:${w}px;height:${h}px;object-fit:cover">` : renderAd(tpl, data, size)} w={w} h={h} width={W} raw={rawView} />
                        : <div style={{ width: W, height: Math.round(h * W / w), borderRadius: 8, background: "#f3f3f3", display: "grid", placeItems: "center", textAlign: "center", padding: 12, boxSizing: "border-box", color: c.error ? "#a00" : "#555" }}>
                            {c.busy ? "Making it… (20 to 90 seconds)" : c.error ? c.error : <button style={btn} onClick={() => run(t.id, e.id)} disabled={!pick.length}>Make this one ({e.guess})</button>}
                          </div>}
                      <figcaption style={cap}>
                        <b>{e.label}</b><br />
                        {c.inr != null ? <>Real cost <b>₹{c.inr.toFixed(2)}</b> (${c.usd?.toFixed(4)}) · {c.secs}s<br /><span style={{ color: "#888", fontSize: 12 }}>{c.how}</span><br />
                          <button style={{ ...btn, padding: "3px 8px", marginTop: 4 }} onClick={() => run(t.id, e.id)}>Again</button>{" "}
                          <button style={{ ...btn, padding: "3px 8px", marginTop: 4 }} onClick={() => download(t.id, e.id)}>Download</button></> : null}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
              <details style={{ marginTop: 8 }}>
                <summary style={{ cursor: "pointer", color: "#555" }}>Edit the words for this template</summary>
                <div style={{ display: "grid", gap: 6, maxWidth: 520, marginTop: 8 }}>
                  {Object.entries(tplWords[t.id] || {}).map(([k, v]) => (
                    <label key={k} style={{ display: "grid", gap: 2 }}><span style={{ fontSize: 12, color: "#666" }}>{k}</span>
                      <textarea value={v} rows={Math.min(5, v.split("\n").length)} onChange={(e) => setWords((x) => ({ ...x, [t.id]: { ...(x[t.id] || {}), [k]: e.target.value } }))} style={{ font: "inherit", padding: 6, border: "1px solid #ccc", borderRadius: 6 }} />
                    </label>
                  ))}
                </div>
              </details>
            </section>
          );
        })}
      </>}
    </div>
  );
}
const btn: React.CSSProperties = { padding: "8px 14px", border: "1px solid #bbb", borderRadius: 8, background: "#fff", cursor: "pointer", font: "inherit" };
const fig: React.CSSProperties = { margin: 0, flex: "0 0 auto" };
const cap: React.CSSProperties = { fontSize: 13, marginTop: 6, maxWidth: 230 };
