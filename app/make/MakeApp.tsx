"use client";
// /make: the static maker. Opens with a cooking intro, then a simple chat:
// the ad you're remixing → your website → your product → offer & vibe → 3 statics × 3 sizes.
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { makeScene, sceneEngine, type Scene } from "@/lib/ai/image";
import { offerLabel, writeCopy, type AdCopy, type AdKey, type Lang, type Vibe } from "@/lib/maker/copy";
import { hasWhiteBackground, loadFonts, loadImage, renderAd, SIZES, type Size } from "@/lib/maker/render";
import type { BrandKit, Product } from "@/lib/maker/brandParse";
import { makeCopy as T } from "@/lib/content";

type Step = "ref" | "site" | "kit" | "product" | "offer" | "cooking" | "done";
const ORDER: Step[] = ["ref", "site", "kit", "product", "offer", "cooking", "done"];
const TRUST = ["COD available", "Free delivery", "Easy returns", "Made in India"];
const proxied = (src: string) => (!src ? "" : src.startsWith("blob:") || src.startsWith("data:") || src.startsWith("/") ? src : "/api/img?url=" + encodeURIComponent(src));

export default function MakeApp() {
  const q = useSearchParams();
  const ref = useMemo(() => {
    const r = { image: q.get("image") || "", headline: q.get("headline") || "", offer: q.get("offer") || "", product: q.get("product") || "", format: q.get("format") || "", brief: q.get("brief") || "", brand: q.get("brand") || "", angle: q.get("angle") || "", hook: q.get("hook") || "" };
    return r.image || r.headline || r.brief ? r : null;
  }, [q]);

  const [intro, setIntro] = useState(true);
  const [step, setStep] = useState<Step>(ref ? "ref" : "site");
  const [site, setSite] = useState(q.get("site") || "");
  const [kit, setKit] = useState<BrandKit | null>(null);
  const [kitErr, setKitErr] = useState("");
  const [reading, setReading] = useState(false);
  const [prod, setProd] = useState({ name: "", price: "", was: "", about: "", image: "" });
  const [trust, setTrust] = useState<string[]>([]);
  const [offer, setOffer] = useState(ref?.offer || "");
  const [vibe, setVibe] = useState<Vibe>("spicy");
  const [lang, setLang] = useState<Lang>("en");
  const [ads, setAds] = useState<Record<AdKey, AdCopy> | null>(null);
  const [size, setSize] = useState<Size>("4:5");
  const [seed, setSeed] = useState(7);
  const [assets, setAssets] = useState<{ product: HTMLImageElement | null; logo: HTMLImageElement | null; white: boolean; scene: Scene; sceneImg: HTMLImageElement | null } | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  const at = (s: Step) => ORDER.indexOf(step) >= ORDER.indexOf(s);
  useEffect(() => { if (!intro) setTimeout(() => bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 60); }, [step, intro, kit, ads]);

  // ── Intro: skip for reduced motion; otherwise ~3.6s ──
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setIntro(false), reduce ? 0 : 3900);
    return () => clearTimeout(t);
  }, []);

  async function readSite(e?: React.FormEvent) {
    e?.preventDefault();
    if (!site.trim()) return;
    setReading(true); setKitErr("");
    try {
      const r = await fetch("/api/brand?site=" + encodeURIComponent(site.trim()));
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Couldn't read that site.");
      setKit(j); setLang(j.hinglish ? "hl" : "en");
    } catch (err) {
      setKitErr(String((err as Error).message));
      const host = site.replace(/^https?:\/\//, "").split("/")[0];
      setKit({ site: host, name: host.split(".")[0], description: "", logo: "", colors: ["#FF5A1F", "#FF8CC6", "#FFC21A", "#17110D", "#FFF7EC"], fonts: [], googleFonts: [], tone: ["friendly", "clear"], voiceLine: "", hinglish: false, products: [], shopify: false, read: false });
    }
    setReading(false); setStep("kit");
  }

  function pickProduct(p: Product) {
    setProd({ name: p.title, price: p.price ? String(p.price) : "", was: p.was ? String(p.was) : "", about: "", image: p.image });
  }

  async function cook() {
    if (!kit) return;
    setStep("cooking");
    const font = kit.googleFonts[0] || "Archivo";
    if (font !== "Archivo" && !document.querySelector(`link[data-font="${font}"]`)) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.font = font;
      l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font).replace(/%20/g, "+")}:wght@400;700;800;900&display=swap`; document.head.appendChild(l);
    }
    const name = shortName(prod.name || "your product");
    const product = { name, price: num(prod.price), was: num(prod.was), about: prod.about };
    // Copy: the server's free Gemini key if set, else the built-in writer
    let copy = writeCopy({ product, offer, trust, lang, vibe, ref: ref ? { headline: ref.headline, angle: ref.angle, hook: ref.hook, brand: ref.brand } : null, brand: kit });
    try {
      const r = await fetch("/api/copy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brand: kit, product, offer: offerLabel(offer, product.price, product.was), trust, lang, vibe, ref }) });
      const j = r.ok ? await r.json() : null; if (j && j.remix) { copy = { remix: { ...copy.remix, ...j.remix, why: copy.remix.why }, offer: { ...copy.offer, ...j.offer }, trust: { ...copy.trust, ...j.trust } }; }
    } catch { /* keep built-in copy */ }
    const [img, logo] = await Promise.all([loadImage(proxied(prod.image)), loadImage(proxied(kit.logo)), loadFonts(font)]);
    const scene = await makeScene({ brandName: kit.name, colors: kit.colors, productName: name, mood: kit.tone.join(", "), vibe, width: 1080, height: 1350 });
    const sceneImg = scene.kind === "image" ? await loadImage(scene.src) : null;
    setAssets({ product: img, logo, white: img ? hasWhiteBackground(img) : false, scene, sceneImg });
    setAds(copy);
    setTimeout(() => setStep("done"), 1400);
  }

  const restart = () => { setAds(null); setAssets(null); setStep("product"); };

  if (intro) return <Intro refImage={ref?.image} onSkip={() => setIntro(false)} />;

  return (
    <div className="mk">
      <header className="mk-top">
        <a className="mk-logo" href="/"><span className="mk-mark">m</span>makestatics</a>
        <span className="mk-pill">{T.badge}</span>
      </header>

      <main className="mk-chat" aria-live="polite">
        <Bot>{T.hello}</Bot>

        {ref && (
          <>
            <Bot>
              <p>{T.refIntro}</p>
              <div className="mk-ref">
                {ref.image && <img src={ref.image} alt="" referrerPolicy="no-referrer" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />}
                <div>
                  {ref.brand && <small>{ref.brand}{ref.format ? " · " + ref.format.replace(/^\w/, (m) => m.toUpperCase()) : ""}</small>}
                  {ref.headline && <b>“{ref.headline}”</b>}
                  {ref.offer && <span className="mk-tag">{ref.offer}</span>}
                  {ref.angle && <p className="mk-mute">Angle: {ref.angle}</p>}
                </div>
              </div>
              {step === "ref" && <button className="mk-btn" onClick={() => setStep("site")}>{T.refGo}</button>}
            </Bot>
            {at("site") && <Me>{T.refYes}</Me>}
          </>
        )}

        {at("site") && (
          <Bot>
            <p>{T.siteAsk}</p>
            {step === "site" ? (
              <form className="mk-composer" onSubmit={readSite}>
                <label htmlFor="mk-site" className="sr">Your website</label>
                <input id="mk-site" value={site} onChange={(e) => setSite(e.target.value)} placeholder="yourbrand.com" autoComplete="url" autoFocus />
                <button className="mk-send" disabled={reading || !site.trim()} aria-label="Read my website">{reading ? <span className="mk-dots"><i /><i /><i /></span> : "→"}</button>
              </form>
            ) : null}
            {reading && <p className="mk-mute">{T.reading(site)}</p>}
          </Bot>
        )}

        {at("kit") && kit && (
          <>
            <Me>{kit.site}</Me>
            <Bot>
              <p>{kitErr ? T.kitManual : T.kitFound}</p>
              {kitErr && <p className="mk-mute">{kitErr}</p>}
              <div className="mk-kit">
                <div className="mk-kit-row">
                  {kit.logo ? <img className="mk-kit-logo" src={proxied(kit.logo)} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} /> : null}
                  <input className="mk-kit-name" value={kit.name} onChange={(e) => setKit({ ...kit, name: e.target.value })} aria-label="Brand name" />
                </div>
                <div className="mk-swatches">
                  {kit.colors.map((c, i) => (
                    <label key={i} className="mk-sw" style={{ background: c }} title="Tap to change">
                      <input type="color" value={c} onChange={(e) => { const cs = [...kit.colors]; cs[i] = e.target.value.toUpperCase(); setKit({ ...kit, colors: cs }); }} aria-label={`Colour ${i + 1}`} />
                    </label>
                  ))}
                </div>
                <div className="mk-chips">
                  {kit.fonts[0] && <span className="mk-chip">Aa {kit.fonts[0]}</span>}
                  {kit.tone.map((t) => <span key={t} className="mk-chip soft">{t}</span>)}
                </div>
                {kit.voiceLine && <p className="mk-voice">“{kit.voiceLine}”</p>}
              </div>
              {step === "kit" && <div className="mk-row"><button className="mk-btn" onClick={() => setStep("product")}>{T.kitOk}</button><button className="mk-btn ghost" onClick={() => { setKit(null); setStep("site"); }}>{T.kitRetry}</button></div>}
            </Bot>
            {at("product") && <Me>{T.kitYes}</Me>}
          </>
        )}

        {at("product") && kit && (
          <Bot>
            <p>{T.productAsk}</p>
            {kit.products.length > 0 && (
              <div className="mk-prods">
                {kit.products.slice(0, 8).map((p) => (
                  <button key={p.handle} className={"mk-prod" + (prod.image === p.image ? " on" : "")} onClick={() => pickProduct(p)} disabled={step !== "product"}>
                    <img src={proxied(p.image)} alt="" loading="lazy" />
                    <span>{shortName(p.title)}</span>
                    {p.price != null && <small>₹{Math.round(p.price).toLocaleString("en-IN")}</small>}
                  </button>
                ))}
              </div>
            )}
            {step === "product" && (
              <div className="mk-form">
                <label className="mk-upload">
                  {prod.image ? <img src={proxied(prod.image)} alt="" /> : <span>{T.upload}</span>}
                  <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setProd({ ...prod, image: URL.createObjectURL(f) }); }} />
                </label>
                <div className="mk-fields">
                  <input value={prod.name} onChange={(e) => setProd({ ...prod, name: e.target.value })} placeholder={T.pName} aria-label="Product name" />
                  <div className="mk-two"><input inputMode="numeric" value={prod.price} onChange={(e) => setProd({ ...prod, price: e.target.value })} placeholder={T.pPrice} aria-label="Price" /><input inputMode="numeric" value={prod.was} onChange={(e) => setProd({ ...prod, was: e.target.value })} placeholder={T.pWas} aria-label="Old price" /></div>
                  <input value={prod.about} onChange={(e) => setProd({ ...prod, about: e.target.value })} placeholder={T.pAbout} aria-label="About the product" />
                </div>
              </div>
            )}
            {step === "product" && (
              <>
                <p className="mk-mute">{T.trustAsk}</p>
                <div className="mk-chips">{TRUST.map((t) => <button key={t} className={"mk-chip btn" + (trust.includes(t) ? " on" : "")} onClick={() => setTrust(trust.includes(t) ? trust.filter((x) => x !== t) : [...trust, t])}>{trust.includes(t) ? "✓ " : ""}{t}</button>)}</div>
                <button className="mk-btn" disabled={!prod.name.trim()} onClick={() => setStep("offer")}>{T.productOk}</button>
              </>
            )}
          </Bot>
        )}

        {at("offer") && (
          <>
            <Me>{shortName(prod.name)}{prod.price ? ` · ₹${prod.price}` : ""}{trust.length ? ` · ${trust.join(", ")}` : ""}</Me>
            <Bot>
              <p>{T.offerAsk}</p>
              {step === "offer" ? (
                <>
                  <div className="mk-chips">{["", "10% off", "20% off", "50% off", "Buy 2 Get 1", "Free gift"].map((o) => <button key={o} className={"mk-chip btn" + (offer === o ? " on" : "")} onClick={() => setOffer(o)}>{o || T.noOffer}</button>)}</div>
                  <input className="mk-inline" value={offer} onChange={(e) => setOffer(e.target.value)} placeholder={T.offerOwn} aria-label="Your offer" />
                  <p className="mk-mute">{T.vibeAsk}</p>
                  <div className="mk-seg">{(["safe", "spicy", "wild"] as Vibe[]).map((v) => <button key={v} className={vibe === v ? "on" : ""} onClick={() => setVibe(v)}>{T.vibes[v]}</button>)}</div>
                  <div className="mk-seg">{(["en", "hl", "hi"] as Lang[]).map((l) => <button key={l} className={lang === l ? "on" : ""} onClick={() => setLang(l)}>{T.langs[l]}</button>)}</div>
                  <button className="mk-btn big" onClick={cook}>{T.cook}</button>
                </>
              ) : null}
            </Bot>
          </>
        )}

        {at("cooking") && (
          <>
            <Me>{offer || T.noOffer} · {T.vibes[vibe]} · {T.langs[lang]}</Me>
            {step === "cooking" && <Bot><div className="mk-mini"><Pot small /> <span>{T.cooking}</span></div></Bot>}
          </>
        )}

        {step === "done" && ads && assets && kit && (
          <Bot wide>
            <p>{T.doneIntro}</p>
            <div className="mk-seg sizes">{(Object.keys(SIZES) as Size[]).map((s) => <button key={s} className={size === s ? "on" : ""} onClick={() => setSize(s)}>{s}</button>)}</div>
            <div className="mk-results">
              {(["remix", "offer", "trust"] as AdKey[]).map((k) => (
                <AdCard key={k} k={k} copy={ads[k]} onCopy={(c) => setAds({ ...ads, [k]: c })} size={size} seed={seed} vibe={vibe} lang={lang} trust={trust}
                  brand={{ name: kit.name, colors: kit.colors, font: kit.googleFonts[0] || "Archivo", logo: assets.logo }}
                  product={{ img: assets.product, whiteBg: assets.white, price: num(prod.price), was: num(prod.was) }} scene={assets.scene} sceneImg={assets.sceneImg} file={`${slug(kit.name)}_${k}`} />
              ))}
            </div>
            <div className="mk-row">
              <button className="mk-btn" onClick={() => downloadAll(kit.name)}>{T.downloadAll}</button>
              <button className="mk-btn ghost" onClick={() => setSeed(seed + 1)}>{T.reshuffle}</button>
              <button className="mk-btn ghost" onClick={restart}>{T.another}</button>
            </div>
            <p className="mk-mute small">{sceneEngine() === "template" ? T.engineA : T.engineB}</p>
          </Bot>
        )}
        <div ref={bottom} />
      </main>
    </div>
  );
}

// ── One result: live canvas preview + edit + download ──
function AdCard(p: { k: AdKey; copy: AdCopy; onCopy: (c: AdCopy) => void; size: Size; seed: number; vibe: Vibe; lang: Lang; trust: string[]; brand: { name: string; colors: string[]; font: string; logo: HTMLImageElement | null }; product: { img: HTMLImageElement | null; whiteBg: boolean; price: number | null; was: number | null }; scene: Scene; sceneImg: HTMLImageElement | null; file: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [edit, setEdit] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (cv.current) renderAd(cv.current, { size: p.size, layout: p.k, vibe: p.vibe, lang: p.lang, seed: p.seed + p.k.length, brand: p.brand, product: p.product, copy: p.copy, trust: p.trust, scene: p.scene, sceneImg: p.sceneImg });
  }, [p.size, p.k, p.vibe, p.lang, p.seed, p.brand, p.product, p.copy, p.trust, p.scene, p.sceneImg]);
  const set = (f: keyof AdCopy) => (e: React.ChangeEvent<HTMLInputElement>) => p.onCopy({ ...p.copy, [f]: e.target.value });
  return (
    <article className="mk-ad">
      <div className="mk-ad-label">{T.angles[p.k]}</div>
      <canvas ref={cv} className="mk-canvas" data-file={`${p.file}_${p.size.replace(":", "x")}`} aria-label={`${T.angles[p.k]} static, ${p.size}`} />
      <p className="mk-why">💡 {p.copy.why}</p>
      {edit && (
        <div className="mk-edit">
          <input value={p.copy.headline} onChange={set("headline")} aria-label="Headline" />
          <input value={p.copy.sub} onChange={set("sub")} aria-label="Sub line" />
          <div className="mk-two"><input value={p.copy.badge} onChange={set("badge")} aria-label="Badge" placeholder="Badge" /><input value={p.copy.cta} onChange={set("cta")} aria-label="Button" /></div>
        </div>
      )}
      <div className="mk-ad-acts">
        <button className="mk-btn" onClick={() => cv.current && save(cv.current)}>{T.download}</button>
        <button className="mk-btn ghost" onClick={() => setEdit(!edit)}>{edit ? T.doneEdit : T.edit}</button>
        <button className="mk-btn ghost" onClick={async () => { await navigator.clipboard.writeText(p.copy.primary); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "✓" : T.caption}</button>
      </div>
    </article>
  );
}

function save(c: HTMLCanvasElement) {
  const a = document.createElement("a"); a.download = (c.dataset.file || "static") + ".png"; a.href = c.toDataURL("image/png"); a.click();
}
// Every angle in every size: render off-screen copies so all 9 files download
async function downloadAll(_brand: string) {
  const cards = [...document.querySelectorAll<HTMLCanvasElement>(".mk-canvas")];
  cards.forEach((c, i) => setTimeout(() => save(c), i * 350));
}
const num = (s: string) => { const n = Number(String(s).replace(/[^\d.]/g, "")); return n > 0 ? n : null; };
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "brand";
function shortName(t: string) { const s = t.split(/\s\|\s/)[0].trim(); const w = s.split(" "); return w.length > 5 ? w.slice(0, 5).join(" ") : s; }

function Bot({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return <div className={"mk-msg bot" + (wide ? " wide" : "")}><span className="mk-ava" aria-hidden="true">🍳</span><div className="mk-bubble">{children}</div></div>;
}
function Me({ children }: { children: React.ReactNode }) {
  return <div className="mk-msg me"><div className="mk-bubble">{children}</div></div>;
}

// ── The cooking intro ──
function Pot({ small }: { small?: boolean }) {
  return (
    <svg className={"mk-pot" + (small ? " small" : "")} viewBox="0 0 220 200" aria-hidden="true">
      <g className="mk-steam" fill="none" stroke="#FFF7EC" strokeWidth="6" strokeLinecap="round" opacity=".85">
        <path d="M80 40 C 70 25, 92 15, 82 0" /><path d="M110 44 C 100 26, 122 16, 112 -2" /><path d="M140 40 C 130 25, 152 15, 142 0" />
      </g>
      <g className="mk-lid"><rect x="42" y="56" width="136" height="16" rx="8" fill="#17110D" /><rect x="98" y="44" width="24" height="14" rx="6" fill="#17110D" /></g>
      <path d="M36 72 h148 v58 a40 40 0 0 1 -40 40 h-68 a40 40 0 0 1 -40 -40 z" fill="#FF5A1F" stroke="#17110D" strokeWidth="6" />
      <rect x="18" y="84" width="22" height="12" rx="6" fill="#17110D" /><rect x="180" y="84" width="22" height="12" rx="6" fill="#17110D" />
      <path d="M58 100 h104" stroke="#FFF7EC" strokeWidth="6" strokeLinecap="round" opacity=".5" />
      <g className="mk-flame">
        <path d="M80 200 C 70 186, 84 178, 88 168 C 92 182, 100 186, 96 200 Z" fill="url(#mkf)" />
        <path d="M104 200 C 94 184, 108 172, 112 160 C 116 176, 126 184, 120 200 Z" fill="url(#mkf)" />
        <path d="M128 200 C 120 186, 132 178, 136 168 C 140 182, 148 186, 144 200 Z" fill="url(#mkf)" />
      </g>
      <defs><linearGradient id="mkf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1E5BFF" /><stop offset=".6" stopColor="#4FC3FF" /><stop offset="1" stopColor="#B8F0FF" /></linearGradient></defs>
    </svg>
  );
}
function Intro({ refImage, onSkip }: { refImage?: string; onSkip: () => void }) {
  const items = [
    { side: -1, y: -40, r: -18, d: 0.05, node: refImage ? <img src={refImage} alt="" referrerPolicy="no-referrer" /> : <b style={{ background: "#FF8CC6" }}>winning ad</b> },
    { side: 1, y: -80, r: 14, d: 0.2, node: <b style={{ background: "#D7FF3A" }}>50% OFF</b> },
    { side: -1, y: 60, r: 10, d: 0.38, node: <b style={{ background: "#FFF7EC" }}>your product</b> },
    { side: 1, y: 40, r: -12, d: 0.52, node: <b style={{ background: "#FFC21A" }}>COD ✓</b> },
    { side: -1, y: -120, r: 6, d: 0.68, node: <span className="mk-swatch3"><i style={{ background: "#FF5A1F" }} /><i style={{ background: "#FF8CC6" }} /><i style={{ background: "#5CC8FF" }} /></span> },
    { side: 1, y: -10, r: -8, d: 0.82, node: <b style={{ background: "#17110D", color: "#FFF7EC", borderColor: "#FFF7EC" }}>Aa</b> },
    { side: -1, y: 10, r: 20, d: 0.96, node: <span className="mk-emoji">🌶️</span> },
    { side: 1, y: 90, r: 16, d: 1.08, node: <b style={{ background: "#5CC8FF" }}>Hinglish</b> },
    { side: -1, y: -70, r: -10, d: 1.2, node: <b style={{ background: "#FFF7EC" }}>₹799</b> },
    { side: 1, y: -130, r: 8, d: 1.32, node: <span className="mk-emoji">✨</span> },
    { side: -1, y: 110, r: -6, d: 1.44, node: <b style={{ background: "#FF5A1F" }}>logo</b> },
  ];
  return (
    <div className="mk-intro">
      <button className="mk-skip" onClick={onSkip}>Skip intro</button>
      <div className="mk-stage" role="img" aria-label="Ingredients fly into a pot on a stove">
        {items.map((it, i) => (
          <div key={i} className="mk-ing" style={{ "--sx": `${it.side * 52}vw`, "--sy": `${it.y}px`, "--r": `${it.r}deg`, "--d": `${it.d}s` } as React.CSSProperties}>{it.node}</div>
        ))}
        <div className="mk-glow" />
        <div className="mk-bounce"><Pot /></div>
        <div className="mk-stove" />
        <div className="mk-splash" /><div className="mk-splash two" />
      </div>
      <h1 className="mk-intro-t">Let’s cook <span>your</span> version.</h1>
    </div>
  );
}
