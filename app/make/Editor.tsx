"use client";
// /make: three simple steps on the left (product → template → words), live ad on the right.
// Ads are drawn in code from real templates, so they're instant, free and always spelled right.
// AI is optional and only runs when asked, one image at a time.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getFontEmbedCSS, toPng } from "html-to-image";
import AdFrame from "@/components/ad/AdFrame";
import { DIMS, STAGES, fillWords, renderAd, templateById, templates, type AdData, type Brand, type Lang, type Product, type Size, type Stage } from "@/lib/templates";
import { fillPrompt, photoPrompt } from "@/lib/templates/prompts";
import { fileToData, proxied, saveAs, shrink } from "@/lib/client/images";
import { puterJson, puterPhoto } from "@/lib/client/puter";
import type { BrandKit, Product as KitProduct } from "@/lib/maker/brandParse";
import type { PageProduct } from "@/lib/maker/productParse";

const START_BRAND: Brand = { name: "Your brand", primary: "#FF5A1F", second: "#FF8CC6", ink: "#17110D", paper: "#FFF7EC" };
const SIZES: Size[] = ["1:1", "4:5", "9:16"];
const LANGS: { id: Lang; label: string }[] = [{ id: "en", label: "English" }, { id: "hl", label: "Hinglish" }, { id: "hi", label: "हिंदी" }];
const SCENES = [
  "On a bathroom shelf, soft morning window light",
  "On a marble counter with a few fresh flowers",
  "Held in a hand outdoors, golden-hour sunlight",
  "On a cosy bed with linen sheets, warm light",
  "Seamless studio backdrop in the brand colour, hard shadow",
  "Festive Diwali table with diyas and marigolds",
];
type Info = { engines: string[]; labels: Record<string, string>; default: string; copy: boolean };

const shortName = (t: string) => { const s = t.split(/\s[|–—]\s/)[0].trim(); const w = s.split(/\s+/); return w.length > 7 ? w.slice(0, 7).join(" ") : s; };
const toUrl = (raw: string) => { try { return new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : "https://" + raw.trim()); } catch { return null; } };
const money = (s: string) => { const n = Number(String(s).replace(/[^\d.]/g, "")); return n > 0 ? n : null; };

export default function Editor() {
  const q = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const previewBox = useRef<HTMLDivElement>(null);

  // ── state ──
  const [brand, setBrand] = useState<Brand>(START_BRAND);
  const [tone, setTone] = useState<{ tone: string[]; voiceLine: string }>({ tone: [], voiceLine: "" });
  const [showLogo, setShowLogo] = useState(true);
  const [product, setProduct] = useState<Product>({ name: "", image: "", price: null, was: null });
  const [about, setAbout] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [kitProducts, setKitProducts] = useState<KitProduct[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photo, setPhoto] = useState("");
  const [tplId, setTplId] = useState(() => templateById(q.get("t"))?.id || "search-autocomplete");
  const [words, setWords] = useState<Record<string, Record<string, string>>>({});
  const [edited, setEdited] = useState<Record<string, boolean>>({});
  const [lang, setLang] = useState<Lang>("en");
  const [size, setSize] = useState<Size>("4:5");
  const [stage, setStage] = useState<Stage | "all">(() => templateById(q.get("t"))?.stage || "all");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState<"" | "link" | "copy" | "photo" | "export">("");
  const [msg, setMsg] = useState<{ where: string; text: string; bad?: boolean } | null>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [engine, setEngine] = useState("");
  const [scene, setScene] = useState(SCENES[0]);
  const [space, setSpace] = useState<"top" | "left" | "right" | "bottom" | "none">("top");
  const [idea, setIdea] = useState("");
  const [pw, setPw] = useState(480);
  const [open, setOpen] = useState<Record<string, boolean>>({ product: true, template: true, words: true, photo: false });

  const tpl = templateById(tplId) || templates[0];
  const [W, H] = DIMS[size];

  // ── engines + ?site / ?t from links ──
  useEffect(() => {
    fetch("/api/engines").then((r) => r.json()).then((j: Info) => {
      setInfo(j);
      let saved = ""; try { saved = localStorage.getItem("ms-engine") || ""; } catch { /* private mode */ }
      setEngine(j.engines.includes(saved) ? saved : j.default || j.engines[0] || "");
    }).catch(() => setInfo({ engines: [], labels: {}, default: "", copy: false }));
  }, []);
  const autoRead = useRef(false);
  useEffect(() => { const s = q.get("site") || q.get("url"); if (s && !autoRead.current) { autoRead.current = true; setLink(s); readLink(s); } }); // eslint-disable-line react-hooks/exhaustive-deps

  // Preview fits the right-hand panel
  useEffect(() => {
    const el = previewBox.current; if (!el) return;
    const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); setPw(Math.max(220, Math.min(r.width - 8, (r.height - 8) * (W / H)))); });
    ro.observe(el); return () => ro.disconnect();
  }, [W, H]);

  // ── words ──
  const t = words[tplId] || fillWords(tpl, lang, product, brand);
  const setWord = (k: string, v: string) => { setWords((w) => ({ ...w, [tplId]: { ...(w[tplId] || fillWords(tpl, lang, product, brand)), [k]: v } })); setEdited((e) => ({ ...e, [tplId]: true })); };
  const resetWords = useCallback((p = product, b = brand, l = lang) => { setWords((w) => ({ ...w, [tplId]: fillWords(tpl, l, p, b) })); setEdited((e) => ({ ...e, [tplId]: false })); }, [tplId, tpl, product, brand, lang]);
  // Untouched templates follow the product/brand/language
  const refreshUntouched = () => setWords((w) => Object.fromEntries(Object.entries(w).filter(([id]) => edited[id])));

  // ── what gets drawn ──
  const data: AdData = useMemo(() => ({
    brand: { ...brand, logo: showLogo && brand.logo ? proxied(brand.logo) : undefined },
    product: { ...product, image: proxied(product.image) },
    photo: photo ? proxied(photo) : undefined,
    t, lang,
  }), [brand, showLogo, product, photo, t, lang]);
  const html = useMemo(() => renderAd(tpl, data, size), [tpl, data, size]);
  const thumbData = useMemo(() => ({ ...data }), [brand, showLogo, product, photo, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = templates.filter((x) => stage === "all" || x.stage === stage);

  // ── step 1: product link / website ──
  function applyKit(k: BrandKit) {
    const c = k.colors || [];
    const ink = c.length >= 2 ? c[c.length - 2] : START_BRAND.ink, paper = c.length >= 1 ? c[c.length - 1] : START_BRAND.paper;
    const bright = c.slice(0, Math.max(0, c.length - 2));
    const b: Brand = { name: k.name || brand.name, logo: k.logo || undefined, site: k.site, primary: bright[0] || START_BRAND.primary, second: bright[1] || bright[0] || START_BRAND.second, ink, paper };
    setBrand(b); setTone({ tone: k.tone || [], voiceLine: k.voiceLine || "" });
    if (k.hinglish) setLang("hl");
    return b;
  }
  function applyProduct(p: PageProduct, b: Brand) {
    const np: Product = { name: shortName(p.title), image: p.images[0] || "", price: p.price, was: p.was };
    setProduct(np); setImages(p.images); setAbout(p.description || "");
    if (p.brand && b.name === START_BRAND.name) setBrand({ ...b, name: p.brand });
    refreshUntouched();
  }
  async function readLink(raw = link) {
    const u = toUrl(raw);
    if (!u || !u.hostname.includes(".")) { setMsg({ where: "product", text: "Paste a link like yourbrand.in/products/name", bad: true }); return; }
    setBusy("link"); setMsg(null); setKitProducts([]);
    const isPage = u.pathname.replace(/\/+$/, "").length > 0;
    const [kit, prod] = await Promise.all([
      fetch("/api/brand?site=" + encodeURIComponent(u.origin)).then((r) => (r.ok ? r.json() : null)).catch(() => null) as Promise<BrandKit | null>,
      isPage ? fetch("/api/product?url=" + encodeURIComponent(u.toString())).then(async (r) => ({ ok: r.ok, j: await r.json() })).catch(() => null) : Promise.resolve(null),
    ]);
    const b = kit ? applyKit(kit) : brand;
    if (prod?.ok) { applyProduct(prod.j as PageProduct, b); setMsg({ where: "product", text: `Got it: ${shortName((prod.j as PageProduct).title)}${kit ? ", plus your brand colours and logo" : ""}.` }); }
    else if (kit?.products?.length) { setKitProducts(kit.products); setMsg({ where: "product", text: isPage && prod ? `${prod.j?.error || "Couldn't read that page."} Pick your product below instead.` : "Pick your product below." }); }
    else setMsg({ where: "product", text: (prod?.j?.error as string) || (kit ? "Got your brand colours. Now upload a product photo." : "Couldn't read that site. Upload your product photo instead."), bad: !kit });
    setBusy("");
  }
  async function pickKitProduct(kp: KitProduct) {
    const np: Product = { name: shortName(kp.title), image: kp.image, price: kp.price, was: kp.was };
    setProduct(np); setImages([kp.image]); refreshUntouched();
    // Fetch the full product page for all its photos
    if (kp.url) fetch("/api/product?url=" + encodeURIComponent(kp.url)).then((r) => (r.ok ? r.json() : null)).then((p: PageProduct | null) => { if (p?.images?.length) { setImages(p.images); setAbout(p.description || ""); } }).catch(() => null);
  }
  async function onUpload(f: File | undefined, kind: "product" | "photo") {
    if (!f || !/^image\//.test(f.type)) return;
    const d = await shrink(await fileToData(f), 1600, 0.92);
    if (kind === "product") { setProduct((p) => ({ ...p, image: d })); setImages((x) => [d, ...x]); }
    else { setPhotos((x) => [d, ...x]); setPhoto(d); }
  }

  // ── step 3: AI words (one call, only when asked) ──
  async function writeCopy() {
    setBusy("copy"); setMsg(null);
    const payload = { template: tpl.id, product: { name: product.name || "our product", price: product.price, was: product.was, about }, brand: { name: brand.name, site: brand.site, ...tone }, lang, current: t, idea };
    try {
      let out: Record<string, string> | null = null;
      if (info?.copy) {
        const r = await fetch("/api/fill", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || "Couldn't write this time.");
        out = j.t;
      } else {
        out = await puterJson(fillPrompt(tpl, { product: payload.product, brand: payload.brand, lang, current: t, idea }));
      }
      if (!out) throw new Error("Couldn't write this time. Try again.");
      setWords((w) => ({ ...w, [tplId]: Object.fromEntries(tpl.fields.map((f) => [f.key, String(out![f.key] ?? t[f.key] ?? "")])) }));
      setEdited((e) => ({ ...e, [tplId]: true }));
      setMsg({ where: "words", text: "Written for your product. Edit anything below. Replace any [brackets] with real details." });
    } catch (e) { setMsg({ where: "words", text: (e as Error).message, bad: true }); }
    setBusy("");
  }

  // ── step 4: AI photoshoot (ONE image per click) ──
  async function makePhoto() {
    if (!product.image) { setMsg({ where: "photo", text: "Add your product photo in step 1 first.", bad: true }); return; }
    setBusy("photo"); setMsg({ where: "photo", text: "Shooting your photo… usually 5-20 seconds." });
    try {
      const prompt = photoPrompt({ product: product.name || "the product", brand: brand.name, scene, space, colors: [brand.primary, brand.second] });
      let img: string;
      if (engine.startsWith("puter")) {
        img = await puterPhoto(engine, prompt, await shrink(proxied(product.image), 1024), size);
      } else {
        const ref = await shrink(proxied(product.image), engine === "cloudflare" ? 500 : 1280, 0.92);
        const r = await fetch("/api/photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ engine, aspect: size, image: ref, productName: product.name, brandName: brand.name, scene, space, colors: [brand.primary, brand.second] }) });
        const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
        if (!r.ok || !j.image) throw new Error(j.error || "No photo came back.");
        img = j.image;
      }
      setPhotos((x) => [img, ...x]); setPhoto(img);
      setMsg({ where: "photo", text: tpl.usesPhoto ? "Done. It's in your ad now." : "Done. Pick a template marked “uses photo” (like Meme caption or Lock screen) to show it big." });
    } catch (e) { setMsg({ where: "photo", text: (e as Error).message, bad: true }); }
    setBusy("");
  }

  // ── export ──
  const fontCss = useRef<string | null>(null);
  async function exportSize(s: Size): Promise<string> {
    const [w, h] = DIMS[s];
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-30000px;top:0;pointer-events:none";
    host.innerHTML = renderAd(tpl, data, s);
    rootRef.current!.appendChild(host);
    try {
      const node = host.firstElementChild as HTMLElement;
      await Promise.all([...node.querySelectorAll("img")].map((i) => (i.complete ? Promise.resolve() : i.decode().catch(() => null))));
      await document.fonts.ready;
      if (fontCss.current === null) fontCss.current = await getFontEmbedCSS(node).catch(() => "");
      return await toPng(node, { width: w, height: h, pixelRatio: 1, fontEmbedCSS: fontCss.current || undefined, cacheBust: false });
    } finally { host.remove(); }
  }
  async function download(all = false) {
    setBusy("export");
    try {
      for (const s of all ? SIZES : [size]) saveAs(await exportSize(s), `${brand.name}-${tpl.id}-${s.replace(":", "x")}.png`);
    } catch (e) { setMsg({ where: "export", text: "Couldn't export: " + (e as Error).message, bad: true }); }
    setBusy("");
  }

  const note = (where: string) => msg && msg.where === where ? <p className={"ed-msg" + (msg.bad ? " bad" : "")} role="status">{msg.text}</p> : null;
  const Step = ({ id, n, title, sub, children }: { id: string; n: number; title: string; sub?: string; children: React.ReactNode }) => (
    <section className={"ed-step" + (open[id] ? " open" : "")}>
      <button className="ed-step-h" onClick={() => setOpen((o) => ({ ...o, [id]: !o[id] }))} aria-expanded={!!open[id]}>
        <span className="ed-n">{n}</span><span className="ed-st"><b>{title}</b>{sub && <small>{sub}</small>}</span><span className="ed-chev" aria-hidden="true">▾</span>
      </button>
      {open[id] && <div className="ed-step-b">{children}</div>}
    </section>
  );

  return (
    <div className="ed" ref={rootRef}>
      <header className="ed-top">
        <Link className="ed-logo" href="/"><span className="ed-mark">m</span>makestatics</Link>
        <nav className="ed-nav"><Link href="/templates">All templates</Link><Link href="/studio">Chat studio</Link></nav>
      </header>

      <div className="ed-body">
        <aside className="ed-panel" aria-label="Make your ad">
          {Step({ id: "product", n: 1, title: "Your product", sub: product.name ? shortName(product.name) : "Paste a link or upload a photo", children: (<>
            <form className="ed-row" onSubmit={(e) => { e.preventDefault(); readLink(); }}>
              <label className="sr" htmlFor="ed-link">Product page or website</label>
              <input id="ed-link" className="ed-in" placeholder="yourbrand.in/products/…" value={link} onChange={(e) => setLink(e.target.value)} inputMode="url" />
              <button className="ed-btn" disabled={busy === "link" || !link.trim()}>{busy === "link" ? "Reading…" : "Fetch"}</button>
            </form>
            <p className="ed-help">Paste the product page for the exact product, price and photos. A website link shows your products to pick from.</p>
            {note("product")}
            {kitProducts.length > 0 && (
              <div className="ed-kitgrid">{kitProducts.slice(0, 12).map((p) => (
                <button key={p.handle} className={"ed-kit" + (product.image === p.image ? " on" : "")} onClick={() => pickKitProduct(p)}>
                  <img src={proxied(p.image)} alt="" loading="lazy" /><span>{shortName(p.title)}</span>{p.price != null && <small>₹{Math.round(p.price).toLocaleString("en-IN")}</small>}
                </button>))}</div>
            )}
            <div className="ed-prod">
              <div className="ed-prodimg">{product.image ? <img src={proxied(product.image)} alt="" /> : <span>No photo yet</span>}</div>
              <div className="ed-prodf">
                <label>Name<input className="ed-in" value={product.name} placeholder="Barrier Repair Serum" onChange={(e) => setProduct((p) => ({ ...p, name: e.target.value }))} /></label>
                <div className="ed-row">
                  <label>Price ₹<input className="ed-in" inputMode="numeric" value={product.price ?? ""} onChange={(e) => setProduct((p) => ({ ...p, price: money(e.target.value) }))} /></label>
                  <label>MRP ₹<input className="ed-in" inputMode="numeric" value={product.was ?? ""} onChange={(e) => setProduct((p) => ({ ...p, was: money(e.target.value) }))} /></label>
                </div>
              </div>
            </div>
            {images.length > 1 && (<><p className="ed-lab">Photos from the page: pick the cleanest one</p>
              <div className="ed-thumbs">{images.map((src) => <button key={src} className={product.image === src ? "on" : ""} onClick={() => setProduct((p) => ({ ...p, image: src }))} aria-label="Use this photo"><img src={proxied(src)} alt="" loading="lazy" /></button>)}</div></>)}
            <label className="ed-upload">Upload product photo<input type="file" accept="image/*" onChange={(e) => onUpload(e.target.files?.[0], "product")} /></label>
            <details className="ed-brand">
              <summary>Brand: <b>{brand.name}</b> <i style={{ background: brand.primary }} /><i style={{ background: brand.second }} /><i style={{ background: brand.ink }} /><i style={{ background: brand.paper }} /></summary>
              <label>Brand name<input className="ed-in" value={brand.name} onChange={(e) => setBrand((b) => ({ ...b, name: e.target.value }))} /></label>
              <label>Website<input className="ed-in" value={brand.site || ""} onChange={(e) => setBrand((b) => ({ ...b, site: e.target.value }))} /></label>
              <div className="ed-colors">{(["primary", "second", "ink", "paper"] as const).map((k) => (
                <label key={k}><input type="color" value={brand[k]} onChange={(e) => setBrand((b) => ({ ...b, [k]: e.target.value.toUpperCase() }))} />{{ primary: "Main", second: "Second", ink: "Text", paper: "Background" }[k]}</label>))}</div>
              {brand.logo && <label className="ed-check"><input type="checkbox" checked={showLogo} onChange={(e) => setShowLogo(e.target.checked)} /> Show logo <img src={proxied(brand.logo)} alt="" /></label>}
            </details>
          </>) })}

          {Step({ id: "template", n: 2, title: "Template", sub: tpl.name, children: (<>
            <div className="ed-seg" role="group" aria-label="Funnel stage">
              {(["all", "tofu", "mofu", "bofu"] as const).map((s) => <button key={s} className={stage === s ? "on" : ""} onClick={() => setStage(s)}>{s === "all" ? "All" : s.toUpperCase()}</button>)}
            </div>
            {stage !== "all" && <p className="ed-help">{STAGES.find((s) => s.id === stage)?.job}</p>}
            <div className="ed-tgrid">{shown.map((x) => (
              <button key={x.id} className={"ed-tcard" + (x.id === tplId ? " on" : "")} onClick={() => { setTplId(x.id); setOpen((o) => ({ ...o, words: true })); }} aria-pressed={x.id === tplId}>
                <AdFrame html={renderAd(x, { ...thumbData, t: words[x.id] || fillWords(x, lang, product, brand) }, "4:5")} w={1080} h={1350} width={118} />
                <span>{x.name}</span><small className={"ed-sbadge " + x.stage}>{x.stage.toUpperCase()}</small>
              </button>))}</div>
            <Link className="ed-link" href="/templates">See every template with examples →</Link>
          </>) })}

          {Step({ id: "words", n: 3, title: "Words", sub: "Edit the text on your ad", children: (<>
            <p className="ed-why"><b>{tpl.name}.</b> {tpl.why}</p>
            {tpl.tip && <p className="ed-tip">Heads up: {tpl.tip}</p>}
            <div className="ed-seg" role="group" aria-label="Language">
              {LANGS.map((l) => <button key={l.id} className={lang === l.id ? "on" : ""} onClick={() => { setLang(l.id); if (!edited[tplId]) setWords((w) => { const n = { ...w }; delete n[tplId]; return n; }); }}>{l.label}</button>)}
            </div>
            {lang === "hi" && !edited[tplId] && <p className="ed-help">Tap “Write for my product” to get the words in Hindi.</p>}
            <div className="ed-ai">
              <input className="ed-in" placeholder="Optional: your angle, e.g. “for working moms”" value={idea} onChange={(e) => setIdea(e.target.value)} />
              <button className="ed-btn or" onClick={writeCopy} disabled={busy === "copy"}>{busy === "copy" ? "Writing…" : "✨ Write for my product"}</button>
            </div>
            {note("words")}
            {tpl.fields.map((f) => (
              <label key={f.key} className="ed-field">{f.label}{f.hint && <small>{f.hint}</small>}
                {f.kind === "long" || f.kind === "list"
                  ? <textarea className="ed-in" rows={f.kind === "list" ? Math.min(7, Math.max(3, (t[f.key] || "").split("\n").length + 1)) : 3} value={t[f.key] ?? ""} onChange={(e) => setWord(f.key, e.target.value)} />
                  : <input className="ed-in" value={t[f.key] ?? ""} onChange={(e) => setWord(f.key, e.target.value)} />}
              </label>))}
            <button className="ed-ghost" onClick={() => resetWords()}>Reset to the example words</button>
          </>) })}

          {Step({ id: "photo", n: 4, title: "Photo (optional)", sub: tpl.usesPhoto ? "This template uses a lifestyle photo" : "Lifestyle photo or AI photoshoot", children: (<>
            <div className="ed-thumbs">
              <button className={!photo ? "on" : ""} onClick={() => setPhoto("")}>None</button>
              {photos.map((src) => <button key={src.slice(-40)} className={photo === src ? "on" : ""} onClick={() => setPhoto(src)} aria-label="Use this photo"><img src={src} alt="" /></button>)}
            </div>
            <label className="ed-upload">Upload a lifestyle photo<input type="file" accept="image/*" onChange={(e) => onUpload(e.target.files?.[0], "photo")} /></label>
            <div className="ed-shoot">
              <b>AI photoshoot</b>
              <p className="ed-help">Puts your real product photo into a new scene. One photo per click, so nothing is wasted.</p>
              <div className="ed-chips">{SCENES.map((s) => <button key={s} className={scene === s ? "on" : ""} onClick={() => setScene(s)}>{s.split(",")[0]}</button>)}</div>
              <textarea className="ed-in" rows={2} value={scene} onChange={(e) => setScene(e.target.value)} aria-label="Describe the scene" />
              <div className="ed-row">
                <label>Space for text<select className="ed-in" value={space} onChange={(e) => setSpace(e.target.value as typeof space)}><option value="top">Top</option><option value="left">Left</option><option value="right">Right</option><option value="bottom">Bottom</option><option value="none">None</option></select></label>
                <label>Engine<select className="ed-in" value={engine} onChange={(e) => { setEngine(e.target.value); try { localStorage.setItem("ms-engine", e.target.value); } catch { /* ignore */ } }}>
                  {(info?.engines || []).map((en) => <option key={en} value={en}>{info?.labels[en] || en}</option>)}</select></label>
              </div>
              <button className="ed-btn or wide" onClick={makePhoto} disabled={busy === "photo" || !engine}>{busy === "photo" ? "Shooting…" : "📸 Make 1 photo"}</button>
              {note("photo")}
            </div>
          </>) })}
        </aside>

        <main className="ed-stage">
          <div className="ed-bar">
            <div className="ed-seg" role="group" aria-label="Ad size">{SIZES.map((s) => <button key={s} className={size === s ? "on" : ""} onClick={() => setSize(s)}>{s}</button>)}</div>
            <div className="ed-dl">
              <button className="ed-btn" onClick={() => download(false)} disabled={busy === "export"}>{busy === "export" ? "Saving…" : `Download ${size}`}</button>
              <button className="ed-btn or" onClick={() => download(true)} disabled={busy === "export"}>All 3 sizes</button>
            </div>
          </div>
          {note("export")}
          <div className="ed-preview" ref={previewBox}>
            <div className="ed-ad" style={{ boxShadow: "0 30px 60px -30px rgba(0,0,0,.35)" }}><AdFrame html={html} w={W} h={H} width={Math.round(pw)} /></div>
          </div>
          <p className="ed-foot">{W}×{H}px · {tpl.stage.toUpperCase()} · inspired by real ads #{tpl.inspired.join(", #")} in the swipe file</p>
        </main>
      </div>
    </div>
  );
}
