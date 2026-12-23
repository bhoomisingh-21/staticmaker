"use client";
// /make as a conversation: history on the left, chat in the middle, the live ad on the right.
// Same engine as before: product links, 130+ code-drawn templates, AI words, AI photoshoot, PNG export.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getFontEmbedCSS, toPng } from "html-to-image";
import AdFrame from "@/components/ad/AdFrame";
import { DIMS, STAGES, fillWords, renderAd, templateById, templates, type AdData, type Brand, type Lang, type Product, type Size, type Stage, type Template } from "@/lib/templates";
import { fillPrompt, photoPrompt } from "@/lib/templates/prompts";
import { fileToData, proxied, saveAs, shrink } from "@/lib/client/images";
import { puterJson, puterPhoto } from "@/lib/client/puter";
import type { BrandKit, Product as KitProduct } from "@/lib/maker/brandParse";
import type { PageProduct } from "@/lib/maker/productParse";
import { deleteStudio, getStudio, listStudio, studioPieces, type OldChat } from "@/lib/client/studioHistory";

// ── types ──
type Words = Record<string, string>;
type Msg =
  | { id: string; role: "user"; text: string; img?: string }
  | { id: string; role: "bot"; kind: "text"; text: string; tone?: "bad" | "good"; chips?: string[] }
  | { id: string; role: "bot"; kind: "thinking"; text: string }
  | { id: string; role: "bot"; kind: "product"; text: string }
  | { id: string; role: "bot"; kind: "kit"; text: string; items: KitProduct[] }
  | { id: string; role: "bot"; kind: "picker"; text: string; stage: Stage | "all"; only?: string[] }
  | { id: string; role: "bot"; kind: "ad"; text: string; tplId: string; t: Words; lang: Lang; photo?: string }
  | { id: string; role: "bot"; kind: "images"; text: string; imgs: { src: string; label: string }[] }; // AI ads from the old Studio
type Session = {
  id: string; title: string; at: number;
  brand: Brand; tone: { tone: string[]; voiceLine: string }; showLogo: boolean;
  product: Product; about: string; images: string[];
  tplId: string; words: Record<string, Words>; edited: Record<string, boolean>; lang: Lang; size: Size;
  photo: string; msgs: Msg[];
  studio?: string; // set when this chat came from the old Studio (its id there)
};
type Old = { id: string; title: string; updated: number; thumb?: string };
type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> & { id?: string } : never) : never;
type Info = { engines: string[]; labels: Record<string, string>; default: string; copy: boolean };

const START_BRAND: Brand = { name: "Your brand", primary: "#FF5A1F", second: "#FF8CC6", ink: "#17110D", paper: "#FFF7EC" };
const SIZES: Size[] = ["1:1", "4:5", "9:16"];
const SCENES = ["Bathroom shelf, soft morning light", "Marble counter with fresh flowers", "Held in hand outdoors, golden hour", "Cosy bed with linen sheets", "Studio backdrop in brand colour", "Festive Diwali table with diyas"];
const KEY = "ms-history-v1";
const uid = () => Math.random().toString(36).slice(2, 10);
const shortName = (t: string) => { const s = t.split(/\s[|–—]\s/)[0].trim(); const w = s.split(/\s+/); return w.length > 7 ? w.slice(0, 7).join(" ") : s; };
const toUrl = (raw: string) => { try { return new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : "https://" + raw.trim()); } catch { return null; } };
const looksLikeLink = (s: string) => /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(s.trim());
const money = (s: string) => { const n = Number(String(s).replace(/[^\d.]/g, "")); return n > 0 ? n : null; };
const rupee = (n?: number | null) => (n ? "₹" + Math.round(n).toLocaleString("en-IN") : "");
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? m + "m ago" : m < 1440 ? Math.round(m / 60) + "h ago" : Math.round(m / 1440) + "d ago"; };
const day = (t: number) => { const d = new Date(t), n = new Date(); const diff = Math.floor((new Date(n.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 864e5); return diff <= 0 ? "Today" : diff === 1 ? "Yesterday" : diff < 7 ? "This week" : "Earlier"; };

function newSession(tplId?: string | null): Session {
  return {
    id: uid(), title: "New ad", at: Date.now(), brand: START_BRAND, tone: { tone: [], voiceLine: "" }, showLogo: true,
    product: { name: "", image: "", price: null, was: null }, about: "", images: [],
    tplId: templateById(tplId)?.id || "search-autocomplete", words: {}, edited: {}, lang: "en", size: "4:5", photo: "", msgs: [],
  };
}
// History keeps everything except big uploaded images (browser storage is small)
const slim = (s: Session): Session => ({
  ...s, photo: s.photo.startsWith("data:") ? "" : s.photo,
  product: { ...s.product, image: s.product.image.startsWith("data:") ? "" : s.product.image },
  images: s.images.filter((x) => !x.startsWith("data:")),
  msgs: s.msgs.filter((m) => !(m.role === "bot" && m.kind === "thinking")).map((m) => (m.role === "user" && m.img ? { ...m, img: undefined } : m.role === "bot" && m.kind === "ad" && m.photo?.startsWith("data:") ? { ...m, photo: undefined } : m.role === "bot" && m.kind === "images" ? { ...m, imgs: m.imgs.filter((x) => !x.src.startsWith("data:")) } : m)),
});

export default function ChatMaker() {
  const q = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  const [s, setS] = useState<Session>(() => newSession(q.get("t")));
  const [history, setHistory] = useState<Session[]>([]);
  const [old, setOld] = useState<Old[]>([]); // chats from the old Studio
  const [info, setInfo] = useState<Info | null>(null);
  const [engine, setEngine] = useState("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState<"" | "link" | "copy" | "photo" | "export">("");
  const [panel, setPanel] = useState<"" | "words" | "photo">(""); // what's open under the live ad
  const [side, setSide] = useState(false);        // history drawer on phones
  const [tw, setTw] = useState(640); // chat column width, for sizing the live ad
  const [scene, setScene] = useState(SCENES[0]);
  const photos = useRef<string[]>([]);
  const [, force] = useState(0);

  const up = useCallback((p: Partial<Session> | ((x: Session) => Partial<Session>)) => setS((x) => ({ ...x, ...(typeof p === "function" ? p(x) : p), at: Date.now() })), []);
  const say = useCallback((m: NewMsg) => { const id = m.id || uid(); setS((x) => ({ ...x, msgs: [...x.msgs.filter((y) => y.id !== id), { ...m, id } as Msg] })); return id; }, []);
  const unsay = useCallback((id: string) => setS((x) => ({ ...x, msgs: x.msgs.filter((m) => m.id !== id) })), []);

  // ── load history + engines; ?site= links ──
  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* storage off */ }
    listStudio().then(setOld);
    fetch("/api/engines").then((r) => r.json()).then((j: Info) => {
      setInfo(j);
      let saved = ""; try { saved = localStorage.getItem("ms-engine") || ""; } catch { /* ignore */ }
      setEngine(j.engines.includes(saved) ? saved : j.default || j.engines[0] || "");
    }).catch(() => setInfo({ engines: [], labels: {}, default: "", copy: false }));
  }, []);
  const auto = useRef(false);
  useEffect(() => {
    if (auto.current) return; auto.current = true;
    const site = q.get("site") || q.get("url");
    if (site) send(site);
    else if (q.get("t")) say({ role: "bot", kind: "text", text: `You picked “${templateById(q.get("t"))?.name}”. Paste your product link and I'll put your product in it.` });
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // ── autosave the session into history (only once it has something in it) ──
  useEffect(() => {
    if (!s.msgs.length) return;
    const tm = setTimeout(() => {
      setHistory((h) => {
        const next = [slim(s), ...h.filter((x) => x.id !== s.id)].slice(0, 40);
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { try { localStorage.setItem(KEY, JSON.stringify(next.slice(0, 10))); } catch { /* full */ } }
        return next;
      });
    }, 600);
    return () => clearTimeout(tm);
  }, [s]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [s.msgs.length]);
  const [W, H] = DIMS[s.size];
  useEffect(() => {
    const el = threadRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setTw(el.getBoundingClientRect().width));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  // The live ad: as wide as fits the chat, but never taller than ~62% of the screen
  const vh = typeof window === "undefined" ? 900 : window.innerHeight;
  const liveW = Math.round(Math.max(220, Math.min(tw - 72, 460, (vh * 0.62) * (W / H))));

  // ── what gets drawn ──
  const tpl = templateById(s.tplId) || templates[0];
  const wordsFor = (x: Template, ss = s) => ss.words[x.id] || fillWords(x, ss.lang, ss.product, ss.brand);
  const t = wordsFor(tpl);
  const base = useMemo(() => ({
    brand: { ...s.brand, logo: s.showLogo && s.brand.logo ? proxied(s.brand.logo) : undefined },
    product: { ...s.product, image: proxied(s.product.image) },
    photo: s.photo ? proxied(s.photo) : undefined,
  }), [s.brand, s.showLogo, s.product, s.photo]);
  const data: AdData = { ...base, t, lang: s.lang };
  const html = useMemo(() => renderAd(tpl, data, s.size), [tpl, base, t, s.lang, s.size]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasProduct = !!(s.product.image || s.product.name);

  // ── actions ──
  function applyKit(k: BrandKit, cur: Brand): Brand {
    const c = k.colors || [];
    const bright = c.slice(0, Math.max(0, c.length - 2));
    return { name: k.name || cur.name, logo: k.logo || undefined, site: k.site, primary: bright[0] || START_BRAND.primary, second: bright[1] || bright[0] || START_BRAND.second, ink: c.length >= 2 ? c[c.length - 2] : START_BRAND.ink, paper: c.length >= 1 ? c[c.length - 1] : START_BRAND.paper };
  }
  function setProduct(np: Product, extra: Partial<Session> = {}) {
    up((x) => ({ product: np, title: np.name || x.title, words: Object.fromEntries(Object.entries(x.words).filter(([id]) => x.edited[id])), ...extra }));
  }
  async function readLink(raw: string) {
    const u = toUrl(raw);
    if (!u) { say({ role: "bot", kind: "text", tone: "bad", text: "That link doesn't look right. Try something like yourbrand.in/products/name" }); return; }
    setBusy("link");
    const th = say({ role: "bot", kind: "thinking", text: `Reading ${u.hostname.replace(/^www\./, "")}…` });
    const isPage = u.pathname.replace(/\/+$/, "").length > 0;
    const [kit, prod] = await Promise.all([
      fetch("/api/brand?site=" + encodeURIComponent(u.origin)).then((r) => (r.ok ? r.json() : null)).catch(() => null) as Promise<BrandKit | null>,
      isPage ? fetch("/api/product?url=" + encodeURIComponent(u.toString())).then(async (r) => ({ ok: r.ok, j: await r.json() })).catch(() => null) : Promise.resolve(null),
    ]);
    unsay(th);
    const brand = kit ? applyKit(kit, s.brand) : s.brand;
    if (kit) up({ brand, tone: { tone: kit.tone || [], voiceLine: kit.voiceLine || "" }, ...(kit.hinglish ? { lang: "hl" as Lang } : {}) });
    if (prod?.ok) {
      const p = prod.j as PageProduct;
      const nb = p.brand && brand.name === START_BRAND.name ? { ...brand, name: p.brand } : brand;
      const np = { name: shortName(p.title), image: p.images[0] || "", price: p.price, was: p.was };
      setProduct(np, { images: p.images, about: p.description || "", brand: nb });
      say({ role: "bot", kind: "product", text: `Got it: **${shortName(p.title)}**${p.price ? ` at ${rupee(p.price)}` : ""}${p.was ? ` (MRP ${rupee(p.was)})` : ""}.${kit ? " I picked up your logo and brand colours too." : ""} Pick the cleanest photo if the first one isn't right.` });
      firstAd(np, nb, p.description || "");
    } else if (kit?.products?.length) {
      say({ role: "bot", kind: "kit", items: kit.products.slice(0, 12), text: `${isPage && prod ? (prod.j?.error || "I couldn't read that page.") + " " : ""}Here's what I found on ${kit.name || u.hostname}. Which one is this ad for?` });
    } else {
      say({ role: "bot", kind: "text", tone: kit ? undefined : "bad", text: (prod?.j?.error as string) || (kit ? "I got your brand colours, but no products. Tap 📎 to upload a product photo." : "I couldn't read that site. Tap 📎 to upload your product photo instead.") });
    }
    setBusy("");
  }
  function pickKit(kp: KitProduct) {
    say({ role: "user", text: shortName(kp.title) });
    const np = { name: shortName(kp.title), image: kp.image, price: kp.price, was: kp.was };
    setProduct(np, { images: [kp.image] });
    if (kp.url) fetch("/api/product?url=" + encodeURIComponent(kp.url)).then((r) => (r.ok ? r.json() : null)).then((p: PageProduct | null) => { if (p?.images?.length) up({ images: p.images, about: p.description || "" }); }).catch(() => null);
    say({ role: "bot", kind: "product", text: `Nice. **${shortName(kp.title)}** it is.` });
    firstAd(np, s.brand);
  }
  function pickTemplate(id: string, echo = true) {
    const x = templateById(id); if (!x) return;
    if (echo) say({ role: "user", text: `Let's try “${x.name}”` });
    up({ tplId: id });
    const ss = { ...s, tplId: id };
    say({ role: "bot", kind: "ad", tplId: id, t: wordsFor(x, ss), lang: s.lang, photo: s.photo || undefined, text: x.tip ? `Here it is. Quick note: ${x.tip}` : `Here it is. ${x.why}` });
  }
  // Writes the words with AI. `o` lets callers pass fresh values that aren't in state yet (right after a fetch).
  async function writeCopy(idea = "", lang: Lang = s.lang, o: { tpl?: Template; product?: Product; brand?: Brand; about?: string; first?: boolean } = {}) {
    const tp = o.tpl || tpl, pr = o.product || s.product, br = o.brand || s.brand, ab = o.about ?? s.about;
    if (!(pr.image || pr.name)) { say({ role: "bot", kind: "text", text: "First tell me which product: paste its link, or tap 📎 to upload a photo." }); return; }
    const cur = s.words[tp.id] && !o.product ? s.words[tp.id] : fillWords(tp, lang, pr, br);
    setBusy("copy");
    const th = say({ role: "bot", kind: "thinking", text: o.first ? `Writing your first ad as a “${tp.name}”…` : idea ? `Rewriting it: “${idea}”…` : "Writing it for your product…" });
    const payload = { template: tp.id, product: { name: pr.name || "our product", price: pr.price, was: pr.was, about: ab }, brand: { name: br.name, site: br.site, ...s.tone }, lang, current: cur, idea };
    try {
      let out: Words | null = null;
      if (info?.copy) {
        const r = await fetch("/api/fill", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || "Couldn't write this time.");
        out = j.t;
      } else if (o.first) out = null; // no server copywriter: keep the example words, never pop up a sign-in by surprise
      else out = await puterJson(fillPrompt(tp, { product: payload.product, brand: payload.brand, lang, current: cur, idea }));
      unsay(th);
      if (!out) {
        if (o.first) { say({ role: "bot", kind: "ad", tplId: tp.id, t: cur, lang, text: firstLine(tp) }); setBusy(""); return; }
        throw new Error("Couldn't write this time. Try again.");
      }
      const nt = Object.fromEntries(tp.fields.map((f) => [f.key, String(out![f.key] ?? cur[f.key] ?? "")]));
      up((x) => ({ tplId: tp.id, words: { ...x.words, [tp.id]: nt }, edited: { ...x.edited, [tp.id]: true } }));
      const brackets = /\[/.test(Object.values(nt).join(" "));
      say({ role: "bot", kind: "ad", tplId: tp.id, t: nt, lang, photo: s.photo || undefined, text: o.first ? firstLine(tp) + (brackets ? " Fill anything in [brackets] with your real details." : "") : brackets ? "Written for your product. Replace anything in [brackets] with your real details with ✏️ Edit words." : "Written for your product. Edit any line with ✏️ Edit words, or just tell me what to change." });
    } catch (e) {
      unsay(th);
      if (o.first) say({ role: "bot", kind: "ad", tplId: tp.id, t: cur, lang, text: firstLine(tp) });
      else say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message });
    }
    setBusy("");
  }
  const firstLine = (tp: Template) => `Here's a first ad, as a “${tp.name}”. Tell me what to change, or tap “Another format” to try a different look.`;
  // No template choice needed: start with a strong format for this product and write it straight away
  function firstAd(pr: Product, br: Brand, about = "") {
    const tp = templateById(pr.was && pr.price && pr.was > pr.price ? "price-drop" : "search-autocomplete")!;
    up({ tplId: tp.id });
    writeCopy("", s.lang, { tpl: tp, product: pr, brand: br, about, first: true });
  }
  async function makePhoto(sceneText = scene) {
    if (!s.product.image) { say({ role: "bot", kind: "text", text: "I need your product photo first. Paste the product link or tap 📎." }); return; }
    setBusy("photo");
    const th = say({ role: "bot", kind: "thinking", text: `Shooting your product: ${sceneText}… (5-20 seconds)` });
    try {
      const prompt = photoPrompt({ product: s.product.name || "the product", brand: s.brand.name, scene: sceneText, space: "top", colors: [s.brand.primary, s.brand.second] });
      let img: string;
      if (engine.startsWith("puter")) img = await puterPhoto(engine, prompt, await shrink(proxied(s.product.image), 1024), s.size);
      else {
        const ref = await shrink(proxied(s.product.image), engine === "cloudflare" ? 500 : 1280, 0.92);
        const r = await fetch("/api/photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ engine, aspect: s.size, image: ref, productName: s.product.name, brandName: s.brand.name, scene: sceneText, space: "top", colors: [s.brand.primary, s.brand.second] }) });
        const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
        if (!r.ok || !j.image) throw new Error(j.error || "No photo came back.");
        img = j.image;
      }
      photos.current = [img, ...photos.current]; force((n) => n + 1);
      unsay(th);
      const photoTpl = tpl.usesPhoto ? tpl : templateById("meme-caption")!;
      up({ photo: img, tplId: photoTpl.id });
      say({ role: "bot", kind: "ad", tplId: photoTpl.id, t: wordsFor(photoTpl), lang: s.lang, photo: img, text: tpl.usesPhoto ? "Fresh from the shoot. It's in your ad now." : "Fresh from the shoot. I put it in “Meme caption” so you can see it big. Lock screen and Advertorial use photos too." });
    } catch (e) { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }

  async function saveImg(src: string, name: string) {
    if (src.startsWith("data:")) return saveAs(src, name);
    try { const b = await (await fetch(proxied(src))).blob(); saveAs(URL.createObjectURL(b), name); } catch { window.open(src, "_blank"); }
  }
  // ── export ──
  const fontCss = useRef<string | null>(null);
  async function exportSize(size: Size, tt: Template = tpl, words: Words = t, lang: Lang = s.lang, ph = s.photo): Promise<string> {
    const [w, h] = DIMS[size];
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-30000px;top:0;pointer-events:none";
    host.innerHTML = renderAd(tt, { ...base, photo: ph ? proxied(ph) : undefined, t: words, lang }, size);
    rootRef.current!.appendChild(host);
    try {
      const node = host.firstElementChild as HTMLElement;
      await Promise.all([...node.querySelectorAll("img")].map((i) => (i.complete ? Promise.resolve() : i.decode().catch(() => null))));
      await document.fonts.ready;
      if (fontCss.current === null) fontCss.current = await getFontEmbedCSS(node).catch(() => "");
      return await toPng(node, { width: w, height: h, pixelRatio: 1, fontEmbedCSS: fontCss.current || undefined, cacheBust: false });
    } finally { host.remove(); }
  }
  async function download(all = false, m?: Extract<Msg, { kind: "ad" }>) {
    setBusy("export");
    try {
      const tt = (m && templateById(m.tplId)) || tpl;
      for (const z of all ? SIZES : [s.size]) saveAs(await exportSize(z, tt, m?.t || t, m?.lang || s.lang, m ? m.photo || "" : s.photo), `${s.brand.name}-${tt.id}-${z.replace(":", "x")}.png`);
    } catch (e) { say({ role: "bot", kind: "text", tone: "bad", text: "Couldn't export: " + (e as Error).message }); }
    setBusy("");
  }

  // ── the composer: links, uploads, and plain-language requests ──
  async function onFile(f?: File) {
    if (!f || !/^image\//.test(f.type)) return;
    const d = await shrink(await fileToData(f), 1600, 0.92);
    say({ role: "user", text: "Here's my product photo", img: d });
    const np = { ...s.product, image: d, name: s.product.name || "My product" };
    setProduct(np, { images: [d, ...s.images] });
    say({ role: "bot", kind: "product", text: "Lovely photo. Add the product name and price below so the ads get them right." });
    if (!s.msgs.some((m) => m.role === "bot" && m.kind === "ad")) firstAd(np, s.brand);
  }
  function send(raw: string) {
    const text = raw.trim(); if (!text || busy === "link") return;
    setInput("");
    if (looksLikeLink(text)) { say({ role: "user", text }); readLink(text); return; }
    say({ role: "user", text });
    const low = text.toLowerCase();
    if (!hasProduct) { say({ role: "bot", kind: "text", text: "Paste your product's link first (like yourbrand.in/products/name), or tap 📎 to upload a photo. Then I'll put it in a proven ad format." }); return; }
    const match = templates.find((x) => low.includes(x.name.toLowerCase()) || x.id.split("-").filter((w) => w.length > 3).some((w) => new RegExp(`\\b${w}`).test(low)));
    if (/^(download|save|export)\b/.test(low)) { download(/all|3|three/.test(low)); say({ role: "bot", kind: "text", text: "Saving it now." }); return; }
    if (/\b(1:1|square)\b/.test(low)) { up({ size: "1:1" }); say({ role: "bot", kind: "text", text: "Switched to square (1:1)." }); return; }
    if (/\b(9:16|story|stories|reel|reels)\b/.test(low)) { up({ size: "9:16" }); say({ role: "bot", kind: "text", text: "Switched to story size (9:16). Text stays clear of the Reels buttons." }); return; }
    if (/\b(4:5|portrait|feed)\b/.test(low)) { up({ size: "4:5" }); say({ role: "bot", kind: "text", text: "Switched to feed size (4:5)." }); return; }
    if (/^(hinglish)$/.test(low) || /\bin hinglish\b/.test(low)) { setLang("hl", true); return; }
    if (/^(hindi|हिंदी)$/.test(low) || /\bin hindi\b/.test(low)) { setLang("hi", true); return; }
    if (/^(english)$/.test(low) || /\bin english\b/.test(low)) { setLang("en", true); return; }
    if (/\b(tofu|mofu|bofu)\b/.test(low)) { const st = low.match(/\b(tofu|mofu|bofu)\b/)![1] as Stage; say({ role: "bot", kind: "picker", stage: st, text: `${st.toUpperCase()}: ${STAGES.find((x) => x.id === st)!.job}` }); return; }
    if (/\b(photo|photoshoot|shoot|scene|lifestyle)\b/.test(low)) { const sc = text.replace(/.*?\b(photoshoot|photo|shoot|scene|lifestyle)\b\s*(of|on|in|with)?\s*/i, "").trim(); makePhoto(sc.length > 6 ? sc : scene); return; }
    if (/\b(another|different|other|next|more) (one|format|template|idea|option)s?\b|^(next|another)$/.test(low)) { say({ role: "bot", kind: "picker", stage: tpl.stage, text: `More ${tpl.stage.toUpperCase()} formats to try:`, only: templates.filter((x) => x.stage === tpl.stage && x.id !== tpl.id).map((x) => x.id) }); return; }
    if (match && text.split(/\s+/).length <= 6) { pickTemplate(match.id, false); return; }
    writeCopy(text);
  }
  function setLang(l: Lang, rewrite = false) {
    up((x) => ({ lang: l, words: x.edited[x.tplId] ? x.words : Object.fromEntries(Object.entries(x.words).filter(([id]) => id !== x.tplId)) }));
    if (l === "hi" || (rewrite && s.edited[s.tplId])) writeCopy(l === "hi" ? "Write it in Hindi" : "", l);
    else say({ role: "bot", kind: "text", text: l === "hl" ? "Hinglish it is." : "Back to English." });
  }

  function restore(h: Session) {
    setS(h); photos.current = []; setSide(false); setPanel("");
    // Studio images are too big for history; bring them back from where Studio kept them
    if (h.studio) getStudio(h.studio).then((c) => {
      if (!c) return;
      const full = Object.fromEntries(studioPieces(c).map((p) => [p.id, p]));
      setS((x) => (x.id !== h.id ? x : { ...x, msgs: x.msgs.map((m) => (m.role === "bot" && m.kind === "images" && full[m.id]?.kind === "images" ? { ...m, imgs: (full[m.id] as Extract<ReturnType<typeof studioPieces>[number], { kind: "images" }>).imgs } : m)) }));
    });
  }
  // Open a chat from the old Studio as a /make chat: same product and brand, its AI ads, and you can keep going
  async function openOld(o: Old) {
    const c: OldChat | null = await getStudio(o.id); if (!c) return;
    const st = c.state, kit = st.kit;
    const brand = kit && kit.colors?.length ? applyKit(kit, START_BRAND) : START_BRAND;
    const product: Product = { name: st.product?.name || "", image: st.product?.image || "", price: money(st.product?.price || ""), was: money(st.product?.was || "") };
    const msgs: Msg[] = studioPieces(c).map((p) => (p.kind === "user" ? { id: p.id, role: "user", text: p.text } : p.kind === "text" ? { id: p.id, role: "bot", kind: "text", text: p.text } : { id: p.id, role: "bot", kind: "images", text: p.text, imgs: p.imgs }));
    if (product.image || product.name) msgs.push({ id: uid(), role: "bot", kind: "product", text: "This chat is from the old Studio. Your product is ready here too: tell me what to make, or tap “Another format”." });
    const ns: Session = { ...newSession(), id: "studio-" + o.id, studio: o.id, title: o.title || product.name || "Studio ad", at: o.updated, brand: { ...brand, name: kit?.name || brand.name }, product, images: product.image ? [product.image] : [], msgs };
    restore(ns);
  }
  function startNew() { setS(newSession()); photos.current = []; setInput(""); setSide(false); setPanel(""); }
  function remove(id: string) {
    setHistory((h) => { const n = h.filter((x) => x.id !== id); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* ignore */ } return n; });
    if (id.startsWith("studio-")) { const sid = id.slice(7); deleteStudio(sid); setOld((o) => o.filter((x) => x.id !== sid)); }
    if (id === s.id) startNew();
  }
  function openVersion(m: Extract<Msg, { kind: "ad" }>) {
    const x = templateById(m.tplId);
    up((y) => ({ tplId: m.tplId, lang: m.lang, words: { ...y.words, [m.tplId]: m.t }, ...(m.photo ? { photo: m.photo } : {}) }));
    say({ role: "user", text: `Go back to the “${x?.name}” version` });
    say({ role: "bot", kind: "ad", tplId: m.tplId, t: m.t, lang: m.lang, photo: m.photo, text: "Here it is again. Edit it below." });
  }

  // ── rendering helpers ──
  const md = (txt: string) => txt.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : <span key={i}>{p}</span>));
  const groups = useMemo(() => {
    type Row = { id: string; title: string; at: number; img: string; color: string; sub: string; open: () => void; studio: boolean };
    const mine = new Set(history.map((h) => h.id));
    const rows: Row[] = [
      ...history.map((h) => ({ id: h.id, title: h.title, at: h.at, img: h.product.image, color: h.brand.primary, sub: h.studio ? "From Studio" : templateById(h.tplId)?.name || "", open: () => restore(h), studio: !!h.studio })),
      ...old.filter((o) => !mine.has("studio-" + o.id)).map((o) => ({ id: "studio-" + o.id, title: o.title || "Studio ad", at: o.updated, img: o.thumb || "", color: "#FF5A1F", sub: "From Studio", open: () => { openOld(o); }, studio: true })),
    ].sort((a, b) => b.at - a.at);
    const g: Record<string, Row[]> = {};
    rows.forEach((h) => { (g[day(h.at)] ||= []).push(h); });
    return Object.entries(g);
  }, [history, old]); // eslint-disable-line react-hooks/exhaustive-deps
  const lastProductId = [...s.msgs].reverse().find((m) => m.role === "bot" && m.kind === "product")?.id;
  const lastAdId = [...s.msgs].reverse().find((m) => m.role === "bot" && m.kind === "ad")?.id;

  function productCard() {
    const p = s.product;
    return (
      <div className="cm-card cm-prod">
        <div className="cm-prod-top">
          <div className="cm-prod-img">{p.image ? <img src={proxied(p.image)} alt="" /> : <span>No photo</span>}</div>
          <div className="cm-prod-f">
            <input className="cm-in big" value={p.name} placeholder="Product name" onChange={(e) => up({ product: { ...p, name: e.target.value }, title: e.target.value || "New ad" })} aria-label="Product name" />
            <div className="cm-row">
              <label>Price<input className="cm-in" inputMode="numeric" value={p.price ?? ""} placeholder="₹" onChange={(e) => up({ product: { ...p, price: money(e.target.value) } })} /></label>
              <label>MRP<input className="cm-in" inputMode="numeric" value={p.was ?? ""} placeholder="₹" onChange={(e) => up({ product: { ...p, was: money(e.target.value) } })} /></label>
            </div>
          </div>
        </div>
        {s.images.length > 1 && <div className="cm-thumbs">{s.images.map((src) => <button key={src.slice(-60)} className={p.image === src ? "on" : ""} onClick={() => up({ product: { ...p, image: src } })} aria-label="Use this photo"><img src={proxied(src)} alt="" /></button>)}</div>}
        <div className="cm-brandline">
          {s.brand.logo && <label className="cm-logo-t" title="Show logo on the ad"><input type="checkbox" checked={s.showLogo} onChange={(e) => up({ showLogo: e.target.checked })} /><img src={proxied(s.brand.logo)} alt="Logo" className="cm-logo" /></label>}
          <input className="cm-in bare" value={s.brand.name} onChange={(e) => up({ brand: { ...s.brand, name: e.target.value } })} aria-label="Brand name" placeholder="Brand" />
          <input className="cm-in bare site" value={s.brand.site || ""} onChange={(e) => up({ brand: { ...s.brand, site: e.target.value } })} aria-label="Website" placeholder="yourbrand.in" />
          {(["primary", "second", "ink", "paper"] as const).map((k) => <label key={k} className="cm-sw" title={{ primary: "Main colour", second: "Second colour", ink: "Text colour", paper: "Background" }[k]} style={{ background: s.brand[k] }}><input type="color" value={s.brand[k]} onChange={(e) => up({ brand: { ...s.brand, [k]: e.target.value.toUpperCase() } })} /></label>)}
        </div>
      </div>
    );
  }
  const setWord = (k: string, v: string) => up((x) => ({ words: { ...x.words, [tpl.id]: { ...wordsFor(tpl, x), [k]: v } }, edited: { ...x.edited, [tpl.id]: true } }));
  function adCard(m: Extract<Msg, { kind: "ad" }>, latest: boolean) {
    const x = templateById(m.tplId) || tpl;
    // Older versions: a small snapshot you can bring back
    if (!latest) {
      const h2 = renderAd(x, { ...base, photo: m.photo ? proxied(m.photo) : base.photo, t: m.t, lang: m.lang }, "4:5");
      return (
        <div className="cm-card cm-ad old">
          <AdFrame html={h2} w={1080} h={1350} width={120} />
          <div className="cm-ad-side">
            <div className="cm-ad-name"><b>{x.name}</b><i className={"cm-st " + x.stage}>{x.stage.toUpperCase()}</i></div>
            <div className="cm-actions"><button onClick={() => openVersion(m)}>↩ Use this version</button><button onClick={() => download(false, m)} disabled={busy === "export"}>⬇ Download</button></div>
          </div>
        </div>
      );
    }
    // The newest ad is live: everything you change shows up here
    return (
      <div className="cm-card cm-live">
        <div className="cm-live-bar">
          <div className="cm-ad-name"><b>{tpl.name}</b><i className={"cm-st " + tpl.stage}>{tpl.stage.toUpperCase()}</i></div>
          <div className="cm-seg small">{SIZES.map((z) => <button key={z} className={s.size === z ? "on" : ""} onClick={() => up({ size: z })}>{z}</button>)}</div>
          <div className="cm-seg small">{([["en", "EN"], ["hl", "Hinglish"], ["hi", "हिंदी"]] as const).map(([k, l]) => <button key={k} className={s.lang === k ? "on" : ""} onClick={() => setLang(k)}>{l}</button>)}</div>
        </div>
        <div className="cm-live-stage"><div className="cm-adwrap" key={tpl.id + s.size}><AdFrame html={html} w={W} h={H} width={liveW} /></div></div>
        <div className="cm-actions">
          <button className={panel === "words" ? "on" : ""} onClick={() => setPanel(panel === "words" ? "" : "words")} aria-expanded={panel === "words"}>✏️ Edit words</button>
          <button onClick={() => { say({ role: "user", text: "Rewrite it for my product" }); writeCopy(); }} disabled={busy === "copy"}>✨ Rewrite</button>
          <button onClick={() => { say({ role: "user", text: "Show me another format" }); say({ role: "bot", kind: "picker", stage: tpl.stage, text: `Other ${tpl.stage.toUpperCase()} formats:` }); }}>🔁 Another format</button>
          <button className={panel === "photo" ? "on" : ""} onClick={() => setPanel(panel === "photo" ? "" : "photo")} aria-expanded={panel === "photo"}>📸 Photo</button>
          <span className="cm-grow" />
          <button className="dark" onClick={() => download(false)} disabled={busy === "export"}>{busy === "export" ? "Saving…" : `⬇ Download ${s.size}`}</button>
          <button className="or" onClick={() => download(true)} disabled={busy === "export"}>All 3 sizes</button>
        </div>
        {panel === "words" && (
          <div className="cm-pane">
            <p className="cm-why">{tpl.why}</p>
            {tpl.tip && <p className="cm-tip">{tpl.tip}</p>}
            {tpl.fields.map((f) => (
              <label key={f.key} className="cm-field">{f.label}{f.hint && <small>{f.hint}</small>}
                {f.kind === "long" || f.kind === "list"
                  ? <textarea className="cm-in" rows={f.kind === "list" ? Math.min(7, Math.max(3, (t[f.key] || "").split("\n").length + 1)) : 3} value={t[f.key] ?? ""} onChange={(e) => setWord(f.key, e.target.value)} />
                  : <input className="cm-in" value={t[f.key] ?? ""} onChange={(e) => setWord(f.key, e.target.value)} />}
              </label>))}
            <div className="cm-pane-foot"><button className="ghost" onClick={() => up((x) => ({ words: Object.fromEntries(Object.entries(x.words).filter(([id]) => id !== tpl.id)), edited: { ...x.edited, [tpl.id]: false } }))}>Reset words</button><button onClick={() => setPanel("")}>Done</button></div>
          </div>
        )}
        {panel === "photo" && (
          <div className="cm-pane">
            <p className="cm-why">Puts your real product into a new scene. One photo per click.</p>
            {photos.current.length > 0 && <div className="cm-thumbs">
              <button className={!s.photo ? "on" : ""} onClick={() => up({ photo: "" })}>None</button>
              {photos.current.map((src) => <button key={src.slice(-40)} className={s.photo === src ? "on" : ""} onClick={() => up({ photo: src })} aria-label="Use this photo"><img src={src} alt="" /></button>)}
            </div>}
            <div className="cm-chips">{SCENES.map((x2) => <button key={x2} className={scene === x2 ? "on" : ""} onClick={() => setScene(x2)}>{x2}</button>)}</div>
            <textarea className="cm-in" rows={2} value={scene} onChange={(e) => setScene(e.target.value)} aria-label="Describe the scene" />
            <div className="cm-pane-foot">
              {(info?.engines.length || 0) > 1 && <select className="cm-in" value={engine} onChange={(e) => { setEngine(e.target.value); try { localStorage.setItem("ms-engine", e.target.value); } catch { /* ignore */ } }} aria-label="Engine">{(info?.engines || []).map((en) => <option key={en} value={en}>{info?.labels[en] || en}</option>)}</select>}
              <button onClick={() => { say({ role: "user", text: `Photoshoot: ${scene}` }); setPanel(""); makePhoto(); }} disabled={busy === "photo" || !engine}>{busy === "photo" ? "Shooting…" : "📸 Make 1 photo"}</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const suggestions = !hasProduct
    ? ["glowe.in/products/barrier-serum", "Upload a photo instead"]
    : ["Make it for working moms", "In Hinglish", "Another format", "Story size", "Photoshoot on a marble counter", "Download"];

  return (
    <div className={"cm" + (side ? " side-open" : "")} ref={rootRef}>
      {/* ── history ── */}
      <aside className="cm-side" aria-label="Your ads">
        <div className="cm-side-top">
          <Link className="cm-logo-link" href="/"><span className="cm-mark">m</span>makestatics</Link>
          <button className="cm-icon only-phone" onClick={() => setSide(false)} aria-label="Close history">✕</button>
        </div>
        <button className="cm-new" onClick={startNew}><span>＋</span> New ad</button>
        <div className="cm-hist">
          {!history.length && !old.length && <p className="cm-empty">Your ads show up here, so you can come back to any of them.</p>}
          {groups.map(([g, list]) => (
            <div key={g}><p className="cm-hg">{g}</p>
              {list.map((h) => (
                <div key={h.id} className={"cm-hi" + (h.id === s.id ? " on" : "")}>
                  <button className="cm-hi-main" onClick={h.open}>
                    <span className="cm-hi-img">{h.img ? <img src={proxied(h.img)} alt="" /> : <i style={{ background: h.color }} />}</span>
                    <span className="cm-hi-t"><b>{h.title}</b><small>{h.studio && <em className="cm-tag">Studio</em>}{h.sub && !h.studio ? h.sub + " · " : ""}{ago(h.at)}</small></span>
                  </button>
                  <button className="cm-hi-x" onClick={() => remove(h.id)} aria-label={`Delete ${h.title}`}>✕</button>
                </div>))}
            </div>))}
        </div>
        <p className="cm-side-foot">Saved in this browser only.</p>
      </aside>
      <div className="cm-scrim" onClick={() => setSide(false)} />

      {/* ── chat ── */}
      <section className="cm-main">
        <header className="cm-top">
          <button className="cm-icon only-phone" onClick={() => setSide(true)} aria-label="Open history">☰</button>
          <nav className="cm-nav" aria-label="Main">
            <Link className="on" href="/make">Make</Link>
            <Link href="/templates">Templates</Link>
          </nav>
          <button className="cm-icon only-phone" onClick={startNew} aria-label="New ad">＋</button>
        </header>

        <div className="cm-thread" ref={threadRef}>
          {!s.msgs.length && (
            <div className="cm-hello">
              <div className="cm-orb" aria-hidden="true"><span /><span /><span /></div>
              <h1>What are we <em>selling</em> today?</h1>
              <p>Paste a product link. I'll pull the photo, price and your brand colours, then drop it into ad formats that actually work on Meta.</p>
              <div className="cm-starters">
                <button onClick={() => fileRef.current?.click()}><b>📎 Upload a photo</b><span>No website? Start from your product photo.</span></button>
                <Link href="/templates"><b>🗂️ Browse {templates.length} formats</b><span>Search bars, WhatsApp chats, receipts, letters…</span></Link>
                <button onClick={() => setInput("https://")}><b>🔗 Paste a product link</b><span>Shopify stores work best.</span></button>
              </div>
            </div>
          )}
          {s.msgs.map((m, i) => (
            <div key={m.id} className={"cm-msg " + m.role} style={{ animationDelay: `${Math.min(i, 2) * 40}ms` }}>
              {m.role === "bot" && <span className="cm-av" aria-hidden="true">m</span>}
              <div className="cm-body">
                {m.role === "user" ? (<>{m.img && <img className="cm-uimg" src={m.img} alt="" />}<p className="cm-bubble">{m.text}</p></>) : (<>
                  {m.kind === "thinking" ? <p className="cm-think"><span className="cm-dots"><i /><i /><i /></span>{m.text}</p> : <p className={"cm-text" + (m.kind === "text" && m.tone ? " " + m.tone : "")}>{md(m.text)}</p>}
                  {m.kind === "product" && m.id === lastProductId && productCard()}
                  {m.kind === "kit" && <div className="cm-card cm-kit">{m.items.map((p) => <button key={p.handle} onClick={() => pickKit(p)}><img src={proxied(p.image)} alt="" loading="lazy" /><span>{shortName(p.title)}</span>{p.price != null && <small>{rupee(p.price)}</small>}</button>)}</div>}
                  {m.kind === "picker" && <Picker m={m} current={s.tplId} onPick={pickTemplate} render={(x) => renderAd(x, { ...base, t: wordsFor(x), lang: s.lang }, "4:5")} />}
                  {m.kind === "ad" && adCard(m, m.id === lastAdId)}
                  {m.kind === "images" && (m.imgs.length ? <div className="cm-card cm-imgs">{m.imgs.map((x, j) => <figure key={j}><img src={proxied(x.src)} alt={x.label} loading="lazy" /><figcaption><span>{x.label}</span><button onClick={() => saveImg(x.src, `${s.brand.name}-studio-${j + 1}.png`)} aria-label="Download">⬇</button></figcaption></figure>)}</div> : <p className="cm-fine left">These images were made in Studio and aren't in this browser anymore.</p>)}
                </>)}
              </div>
            </div>
          ))}
          <div ref={endRef} className="cm-end" />
        </div>

        <div className="cm-dock">
          <div className="cm-sugg">{suggestions.map((x) => <button key={x} onClick={() => (x === "Upload a photo instead" ? fileRef.current?.click() : send(x))}>{x}</button>)}</div>
          <form className="cm-composer" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <button type="button" className="cm-attach" onClick={() => fileRef.current?.click()} aria-label="Upload a product photo">📎</button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
            <label className="sr" htmlFor="cm-input">Message</label>
            <textarea id="cm-input" rows={1} value={input} placeholder={hasProduct ? "Tell me what to change…" : "Paste your product link…"} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} />
            <button className="cm-send" disabled={!input.trim() || !!busy} aria-label="Send">{busy ? <span className="cm-spin" /> : "↑"}</button>
          </form>
          <p className="cm-fine">Ads are drawn from proven templates, so text and prices are always spelled right. You can edit every word.</p>
        </div>
      </section>

    </div>
  );
}

// Format picker inside a chat message. Top-level so its tab state survives re-renders.
function Picker({ m, current, onPick, render }: { m: Extract<Msg, { kind: "picker" }>; current: string; onPick: (id: string) => void; render: (x: Template) => string }) {
  const [st, setSt] = useState<Stage | "all">(m.stage);
  const list = templates.filter((x) => (m.only ? m.only.includes(x.id) : st === "all" || x.stage === st));
  return (
    <div className="cm-card cm-pick">
      {!m.only && <div className="cm-seg small">{(["all", "tofu", "mofu", "bofu"] as const).map((z) => <button key={z} className={st === z ? "on" : ""} onClick={() => setSt(z)}>{z === "all" ? "All" : z.toUpperCase()}</button>)}</div>}
      <div className="cm-rail">{list.map((x) => (
        <button key={x.id} className={"cm-tpl" + (x.id === current ? " on" : "")} onClick={() => onPick(x.id)}>
          <AdFrame html={render(x)} w={1080} h={1350} width={132} />
          <span>{x.name}</span><i className={"cm-st " + x.stage}>{x.stage.toUpperCase()}</i>
        </button>))}</div>
    </div>
  );
}
