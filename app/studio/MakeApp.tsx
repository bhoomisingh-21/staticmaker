"use client";
// /make: a ChatGPT-style ad studio. Cooking intro → chat.
// Paste your website (brand kit) → pick or upload the product → say what to make, pick a template,
// or remix a winning ad from Burrow → 3 finished ads painted by the image engine → edit by chatting.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { BrandKit, Product } from "@/lib/maker/brandParse";
import { conceptBrief, fallbackConcepts, imagePrompt, type Aspect, type Brief, type Concept, type Lang, type Vibe } from "@/lib/maker/artDirector";
import { ideas as ALL_IDEAS, ideaById, stageName, type Idea } from "@/lib/maker/templates";
import { introAds } from "@/lib/introAds";
import IntroAdCard from "@/components/intro/IntroAdCard";
import Intro, { Pot } from "./Intro";
import { asInput, puterImage, puterJson, puterSignIn, puterSignedIn } from "./puter";
import { cropTo, deleteChat, download, fileToData, getChat, listChats, looksLikeSite, proxied, saveChat, shrink, uid } from "./helpers";

type Engine = string;
const isFree = (e: string | null) => !!e && e.startsWith("puter");
type Ref = { image: string; headline: string; offer: string; product: string; format: string; brief: string; brand: string; angle: string; hook: string };
type Prod = { name: string; price: string; was: string; about: string; image: string };
type Job = { mode: "new" | "edit" | "resize" | "variation"; ref?: Ref | null; current?: string; instruction?: string };
type Card = { id: string; concept: Concept; aspect: Aspect; status: "loading" | "done" | "error"; image?: string; error?: string; engine?: string; label?: string; started: number; job: Job };
type Msg =
  | { id: string; role: "me"; text?: string; image?: string; chips?: string[] }
  | { id: string; role: "bot"; kind: "text"; text: string; chips?: { label: string; act: string }[] }
  | { id: string; role: "bot"; kind: "ref"; ref: Ref }
  | { id: string; role: "bot"; kind: "kit" }
  | { id: string; role: "bot"; kind: "products" }
  | { id: string; role: "bot"; kind: "brief" }
  | { id: string; role: "bot"; kind: "round"; status: "thinking" | "ready" | "error"; title: string; by?: string; cards: Card[]; error?: string };
type State = {
  id: string; title: string; thumb?: string; kit: BrandKit | null; product: Prod; trust: string[]; offer: string;
  lang: Lang; vibe: Vibe; ideas: string[]; aspect: Aspect; msgs: Msg[]; ref: Ref | null; awaiting: "" | "site" | "productName";
};

const TRUST = ["COD available", "Free delivery", "Easy returns", "Made in India"];
const OFFERS = ["10% off", "20% off", "50% off", "Buy 2 Get 1", "Free gift"];
const ENGINE_NAME: Record<string, string> = { cloudflare: "FLUX.2 klein · free daily", "puter-gemini": "Free test · Nano Banana", "puter-openai": "Free test · GPT Image", gemini: "Nano Banana · your Google key", openai: "GPT Image · your OpenAI key" };
const LANGS: Record<Lang, string> = { en: "English", hl: "Hinglish", hi: "हिंदी" };
const VIBES: Record<Vibe, string> = { safe: "Safe", spicy: "Spicy 🌶️", wild: "Full wild 🔥" };
const blankKit = (name = ""): BrandKit => ({ site: "", name, description: "", logo: "", colors: ["#FF5A1F", "#17110D", "#FFF7EC"], fonts: [], googleFonts: [], tone: ["friendly", "clear"], voiceLine: "", hinglish: false, products: [], shopify: false, read: false });
const num = (s: string) => { const n = Number(String(s).replace(/[^\d.]/g, "")); return n > 0 ? n : null; };
const shortName = (t: string) => { const s = t.split(/\s\|\s/)[0].trim(); const w = s.split(" "); return w.length > 6 ? w.slice(0, 6).join(" ") : s; };

function fresh(ref: Ref | null, idea: string | null): State {
  const hello: Msg[] = ref
    ? [
        { id: uid(), role: "bot", kind: "text", text: "Let's make your version of this winning ad. Same angle, your brand, your product." },
        { id: uid(), role: "bot", kind: "ref", ref },
        { id: uid(), role: "bot", kind: "text", text: "First, paste your website so it looks like your brand. Or tap 📎 to upload your product photo." },
      ]
    : [{ id: uid(), role: "bot", kind: "text", text: "Hi! I make ready-to-run static ads that look like your brand. Paste your website and I'll learn your colours, fonts and products. Or tap 📎 to upload a product photo." }];
  return {
    id: uid(), title: "New ad", kit: null, product: { name: "", price: "", was: "", about: "", image: "" }, trust: [], offer: ref?.offer || "",
    lang: "en", vibe: "spicy", ideas: idea && ideaById(idea) ? [idea] : [], aspect: "4:5", msgs: hello, ref, awaiting: "site",
  };
}

export default function MakeApp() {
  const q = useSearchParams();
  const ref = useMemo<Ref | null>(() => {
    const r = { image: q.get("image") || "", headline: q.get("headline") || "", offer: q.get("offer") || "", product: q.get("product") || "", format: q.get("format") || "", brief: q.get("brief") || "", brand: q.get("brand") || "", angle: q.get("angle") || "", hook: q.get("hook") || "" };
    return r.image || r.headline || r.brief ? r : null;
  }, [q]);

  const [intro, setIntro] = useState(true);
  const [s, setS] = useState<State>(() => fresh(ref, q.get("idea")));
  const [engines, setEngines] = useState<Engine[] | null>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [aiConcepts, setAiConcepts] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [picker, setPicker] = useState(false);
  const [details, setDetails] = useState(false);
  const [side, setSide] = useState(false);
  const [editing, setEditing] = useState<{ round: string; card: string; title: string } | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [chats, setChats] = useState<{ id: string; title: string; updated: number; thumb?: string }[]>([]);
  const bottom = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const sRef = useRef(s); sRef.current = s;

  // Intro ~3.9s (skipped for reduced motion)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setIntro(false), reduce ? 0 : 3900);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    fetch("/api/engines").then((r) => r.json()).then((j) => {
      const list: Engine[] = j.engines || []; setEngines(list); setAiConcepts(!!j.concepts);
      const saved = localStorage.getItem("mk-engine") as Engine | null;
      setEngine(saved && list.includes(saved) ? saved : j.default || list[0] || null);
    }).catch(() => setEngines([]));
    listChats().then(setChats);
  }, []);
  useEffect(() => { if (!intro) setTimeout(() => bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 50); }, [s.msgs.length, intro]);
  // Save this chat (debounced)
  useEffect(() => {
    if (s.msgs.length < 2) return;
    const t = setTimeout(() => { saveChat({ id: s.id, title: s.title, updated: Date.now(), thumb: s.thumb, state: s }).then(() => listChats().then(setChats)); }, 800);
    return () => clearTimeout(t);
  }, [s]);
  // ?site= from the homepage form
  const autoSite = useRef(false);
  useEffect(() => { const site = q.get("site"); if (!intro && site && !autoSite.current) { autoSite.current = true; readSite(site); } }, [intro]); // eslint-disable-line react-hooks/exhaustive-deps

  const up = useCallback((f: (x: State) => State) => setS((x) => f(x)), []);
  const push = (...m: Msg[]) => up((x) => ({ ...x, msgs: [...x.msgs, ...m] }));
  const bot = (t: string, chips?: { label: string; act: string }[]): Msg => ({ id: uid(), role: "bot", kind: "text", text: t, chips });
  const patchCard = (roundId: string, cardId: string, p: Partial<Card>) => up((x) => ({ ...x, msgs: x.msgs.map((m) => m.role === "bot" && m.kind === "round" && m.id === roundId ? { ...m, cards: m.cards.map((c) => (c.id === cardId ? { ...c, ...p } : c)) } : m) }));
  const patchRound = (roundId: string, p: Partial<Extract<Msg, { kind: "round" }>>) => up((x) => ({ ...x, msgs: x.msgs.map((m) => (m.role === "bot" && m.kind === "round" && m.id === roundId ? ({ ...m, ...p } as Msg) : m)) }));

  const ready = !!s.product.image && !!s.product.name.trim();
  const nextChips = () => [
    ...(s.ref ? [{ label: "✨ Make my version of the winning ad", act: "remix" }] : []),
    { label: "🎨 Pick a template", act: "templates" },
    { label: "🎲 Surprise me with 3 ideas", act: "surprise" },
  ];
  const askWhat = (name: string): Msg[] => [bot(`Got it: ${shortName(name)}.`), { id: uid(), role: "bot", kind: "brief" }];

  // ── Brand ──
  async function readSite(site: string) {
    setReading(true);
    push({ id: uid(), role: "me", text: site });
    try {
      const r = await fetch("/api/brand?site=" + encodeURIComponent(site.trim()));
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Couldn't read that site.");
      up((x) => ({ ...x, kit: j, lang: j.hinglish ? "hl" : x.lang, title: j.name || x.title, awaiting: "" }));
      push({ id: uid(), role: "bot", kind: "kit" });
      if (j.products?.length) push({ id: uid(), role: "bot", kind: "products" }, bot("Pick the product for this ad. Or tap 📎 to upload a different photo."));
      else push(bot("Now tap 📎 and upload your product photo (a clean shot works best)."));
    } catch (e) {
      const host = site.replace(/^https?:\/\//, "").split("/")[0];
      up((x) => ({ ...x, kit: blankKit(host.split(".")[0]), awaiting: "" }));
      push(bot(`I couldn't read ${host} (${(e as Error).message}). No problem: I'll use these colours for now, and you can change them. Tap 📎 to upload your product photo.`), { id: uid(), role: "bot", kind: "kit" });
    }
    setReading(false);
  }

  // ── Product ──
  function pickProduct(p: Product) {
    up((x) => ({ ...x, product: { ...x.product, name: p.title, price: p.price ? String(p.price) : "", was: p.was ? String(p.was) : "", image: p.image }, title: shortName(p.title), awaiting: "" }));
    push({ id: uid(), role: "me", text: shortName(p.title), image: proxied(p.image) }, ...askWhat(p.title));
  }
  async function onFile(f: File) {
    if (!/^image\//.test(f.type)) return;
    const data = await shrink(await fileToData(f), 1400, 0.92);
    const named = !!sRef.current.product.name.trim();
    up((x) => ({ ...x, kit: x.kit || blankKit(), product: { ...x.product, image: data }, awaiting: named ? "" : "productName" }));
    push({ id: uid(), role: "me", image: data, text: text.trim() || undefined });
    if (text.trim() && !named) { setText(""); nameProduct(text.trim()); return; }
    push(...(named ? askWhat(sRef.current.product.name) : [bot("Lovely! What's this product called? Add the price if you want it on the ad, for example: Turntable speaker ₹2,499 (was ₹3,999).")]));
  }
  function nameProduct(t: string) {
    const nums = [...t.matchAll(/₹?\s?(\d[\d,]{1,8})/g)].map((m) => Number(m[1].replace(/,/g, ""))).filter((n) => n > 9);
    const name = t.replace(/\(?\s*(was|mrp)?\s*₹?\s?\d[\d,]*\s*\)?/gi, "").replace(/\s{2,}/g, " ").trim() || t;
    const [a, b] = nums; const price = a && b ? Math.min(a, b) : a; const was = a && b ? Math.max(a, b) : undefined;
    up((x) => ({ ...x, product: { ...x.product, name, price: price ? String(price) : x.product.price, was: was ? String(was) : x.product.was }, title: shortName(name), awaiting: "" }));
    push(...askWhat(name));
  }

  // ── Making ads ──
  const payloadBase = () => {
    const x = sRef.current, k = x.kit || blankKit();
    return {
      brand: { name: k.name, colors: k.colors, fonts: k.fonts, tone: k.tone, voiceLine: k.voiceLine, site: k.site, logo: k.logo },
      product: { name: x.product.name, price: num(x.product.price), was: num(x.product.was), about: x.product.about, image: x.product.image },
      lang: x.lang, vibe: x.vibe, offer: x.offer, trust: x.trust, ideas: x.ideas,
    };
  };
  // Free engines need a (free) Puter sign-in once; the pop-up must come from a tap
  async function needsSignIn(): Promise<boolean> {
    if (!isFree(engine)) return false;
    if (await puterSignedIn()) return false;
    push(bot("The free test engine runs on Puter. Sign in once with a free Puter account (it opens a small window), then send again.", [{ label: "🔑 Sign in to Puter (free)", act: "puter-signin" }]));
    return true;
  }
  async function getConcepts(idea: string, x: State): Promise<{ concepts: Concept[]; by: string }> {
    const base = payloadBase();
    if (aiConcepts || !isFree(engine)) {
      const r = await fetch("/api/concepts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...base, idea, ref: x.ref, count: 3 }) });
      const j = await r.json();
      if (!r.ok || !j.concepts?.length) throw new Error(j.error || "Couldn't think of ideas.");
      return j;
    }
    // No Gemini key on the server: write the concepts with Puter's free chat, looking at the product photo
    const brief: Brief = {
      brand: base.brand, product: { name: base.product.name, price: base.product.price, was: base.product.was, about: base.product.about },
      ref: x.ref, ideas: x.ideas.map((i) => ideaById(i)).filter(Boolean) as Idea[], idea, offer: x.offer, trust: x.trust, lang: x.lang, vibe: x.vibe, count: 3,
    };
    const photo = await asInput(x.product.image, 768);
    const out = await puterJson<{ concepts: Concept[] }>(conceptBrief(brief), photo);
    const ok = out?.concepts?.filter((c) => c && c.scene && c.copy && c.copy.headline).slice(0, 3);
    return ok?.length ? { concepts: ok, by: "ai" } : { concepts: fallbackConcepts(brief), by: "built-in" };
  }
  async function makeRound(idea: string, label: string) {
    if (!engine) { push(bot("No image engine is available. Reload the page.")); return; }
    if (await needsSignIn()) return;
    const x = sRef.current;
    const picked = x.ideas.map((i) => ideaById(i)?.name).filter(Boolean) as string[];
    push({ id: uid(), role: "me", text: label, chips: picked });
    const roundId = uid();
    push({ id: roundId, role: "bot", kind: "round", status: "thinking", title: "Thinking of 3 different ideas…", cards: [] });
    setBusy(true);
    try {
      const j = await getConcepts(idea, x);
      const cards: Card[] = j.concepts.map((c: Concept) => ({ id: uid(), concept: c, aspect: x.aspect, status: "loading", started: Date.now(), job: { mode: "new", ref: x.ref } }));
      patchRound(roundId, { status: "ready", title: "Here are 3 directions. Tap ✏️ Edit on any ad to change it by chatting.", by: j.by, cards });
      setBusy(false);
      await Promise.all(cards.map((c) => paint(roundId, c, c.job)));
    } catch (e) {
      patchRound(roundId, { status: "error", title: "Couldn't start this round.", error: (e as Error).message });
      setBusy(false);
    }
  }
  async function paintFree(c: Card, o: Job): Promise<string> {
    const x = sRef.current, k = x.kit || blankKit();
    const [current, product, logo, refImg] = await Promise.all([
      o.mode === "new" ? null : asInput(o.current, 1280),
      asInput(x.product.image, 1024),
      asInput(k.logo, 512),
      o.mode === "new" ? asInput(o.ref?.image, 1024) : null,
    ]);
    const prompt = imagePrompt({
      mode: o.mode, aspect: c.aspect, concept: c.concept, instruction: o.instruction, lang: x.lang,
      ideas: x.ideas.map((i) => ideaById(i)).filter(Boolean) as Idea[],
      brand: { name: k.name, colors: k.colors, fonts: k.fonts, tone: k.tone },
      product: { name: x.product.name, price: num(x.product.price), was: num(x.product.was), about: x.product.about },
      inputs: { current: !!current, product: !!product, logo: !!logo, ref: !!refImg },
    });
    return puterImage(engine!, prompt, [current, product, logo, refImg].filter(Boolean) as string[], c.aspect);
  }
  async function paint(roundId: string, c: Card, o: Job) {
    try {
      if (isFree(engine)) {
        const img = await cropTo(await paintFree(c, o), c.aspect);
        patchCard(roundId, c.id, { status: "done", image: img, engine: engine || "" });
        if (!sRef.current.thumb) shrink(img, 160, 0.7).then((t) => up((x) => ({ ...x, thumb: x.thumb || t })));
        return;
      }
      const current = o.current ? await shrink(o.current, 1280, 0.9) : undefined;
      const r = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payloadBase(), engine, aspect: c.aspect, concept: c.concept, mode: o.mode, ref: o.ref || null, current, instruction: o.instruction }) });
      const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
      if (!r.ok || !j.image) throw new Error(j.error || "No image came back.");
      const img = await cropTo(j.image, c.aspect);
      patchCard(roundId, c.id, { status: "done", image: img, engine: j.engine });
      if (!sRef.current.thumb) shrink(img, 160, 0.7).then((t) => up((x) => ({ ...x, thumb: x.thumb || t })));
    } catch (e) {
      patchCard(roundId, c.id, { status: "error", error: (e as Error).message });
    }
  }
  // One-card rounds for edits, other sizes and variations
  async function derive(card: Card, mode: "edit" | "resize" | "variation", opts: { aspect?: Aspect; instruction?: string }) {
    if (!card.image) return;
    if (await needsSignIn()) return;
    const job: Job = { mode, current: card.image, instruction: opts.instruction };
    const c: Card = { id: uid(), concept: card.concept, aspect: opts.aspect || card.aspect, status: "loading", started: Date.now(), job, label: mode === "edit" ? `Edit: ${opts.instruction}` : mode === "resize" ? `${opts.aspect} version` : "Variation" };
    const roundId = uid();
    if (mode === "edit") push({ id: uid(), role: "me", text: opts.instruction, chips: ["✏️ " + card.concept.title] });
    push({ id: roundId, role: "bot", kind: "round", status: "ready", title: mode === "edit" ? "Here's the edit." : mode === "resize" ? `Same ad in ${opts.aspect}.` : "A fresh variation to A/B test.", cards: [c] });
    paint(roundId, c, job);
  }

  // ── Sending ──
  function send() {
    const t = text.trim();
    const x = sRef.current;
    if (busy || reading) return;
    if (editing) {
      if (!t) return;
      const m = x.msgs.find((mm) => mm.id === editing.round) as Extract<Msg, { kind: "round" }> | undefined;
      const card = m?.cards.find((cc) => cc.id === editing.card);
      setText(""); setEditing(null);
      if (card) derive(card, "edit", { instruction: t });
      return;
    }
    if (x.awaiting === "productName" && t) { setText(""); push({ id: uid(), role: "me", text: t }); nameProduct(t); return; }
    if (!x.kit && t && looksLikeSite(t)) { setText(""); readSite(t); return; }
    if (!x.kit && t && !x.product.image) { setText(""); push({ id: uid(), role: "me", text: t }, bot("That doesn't look like a website. Paste something like yourbrand.com, or tap 📎 to upload a product photo.")); return; }
    if (!x.product.image) { if (t) { setText(""); push({ id: uid(), role: "me", text: t }); } push(bot(x.kit?.products.length ? "Pick a product above first, or tap 📎 to upload its photo. I'll keep your idea in mind." : "Tap 📎 to upload your product photo first. I'll keep your idea in mind.")); if (t) setText(t); return; }
    if (!x.product.name.trim()) { if (t) { setText(""); push({ id: uid(), role: "me", text: t }); nameProduct(t); } return; }
    if (!t && !x.ideas.length && !x.ref) { box.current?.focus(); return; }
    setText("");
    makeRound(t, t || (x.ideas.length ? "Make ads with these templates" : "Make my version of the winning ad"));
  }
  function chip(act: string) {
    if (act === "templates") setPicker(true);
    else if (act === "remix") makeRound("", "✨ Make my version of the winning ad");
    else if (act === "surprise") makeRound("Surprise me: three clearly different directions.", "🎲 Surprise me with 3 ideas");
    else if (act === "puter-signin") puterSignIn().then((ok) => push(ok ? bot("Connected to Puter ✓ Now tell me what to make:") : bot("Sign-in didn't finish. Tap the button to try again.", [{ label: "🔑 Sign in to Puter (free)", act: "puter-signin" }]), ...(ok ? [{ id: uid(), role: "bot", kind: "brief" } as Msg] : [])));
    else if (act === "skipsite") { up((x) => ({ ...x, kit: x.kit || blankKit(), awaiting: "" })); file.current?.click(); }
  }
  function newChat() { setS(fresh(null, null)); setEditing(null); setText(""); setSide(false); }
  async function openChat(id: string) {
    const c = await getChat<{ state: State }>(id);
    if (c?.state) { setS(c.state); setEditing(null); setSide(false); }
  }

  if (intro) return <Intro refImage={ref?.image} onSkip={() => setIntro(false)} />;
  const lastBrief = [...s.msgs].reverse().find((m) => m.role === "bot" && m.kind === "brief")?.id;
  const k = s.kit;
  const pickedIdeas = s.ideas.map((i) => ideaById(i)).filter(Boolean) as Idea[];

  return (
    <div className={"mk" + (side ? " side-open" : "")}>
      <aside className="mk-side" aria-label="Your ads">
        <a className="mk-logo" href="/"><span className="mk-mark">m</span>makestatics</a>
        <button className="mk-new" onClick={newChat}><span aria-hidden="true">＋</span> New ad</button>
        <a className="mk-sidelink" href="/templates">🎨 Template gallery</a>
        <div className="mk-recent-h">Recent</div>
        <ul className="mk-recent">
          {chats.length === 0 && <li className="mk-mute small">Your ads will show up here.</li>}
          {chats.map((c) => (
            <li key={c.id} className={c.id === s.id ? "on" : ""}>
              <button onClick={() => openChat(c.id)}>{c.thumb ? <img src={c.thumb} alt="" /> : <span className="mk-th0" />}<span>{c.title}</span></button>
              <button className="mk-del" aria-label={`Delete ${c.title}`} onClick={async () => { await deleteChat(c.id); setChats(await listChats()); if (c.id === s.id) newChat(); }}>×</button>
            </li>
          ))}
        </ul>
        <p className="mk-side-note">Saved in this browser only.</p>
      </aside>
      <div className="mk-scrim" onClick={() => setSide(false)} />

      <div className="mk-main">
        <header className="mk-top">
          <button className="mk-burger" aria-label="Open menu" onClick={() => setSide(true)}>☰</button>
          <div className="mk-title">{s.title}</div>
          <nav className="mk-nav" aria-label="Main"><a href="/make">Make</a><a href="/templates">Templates</a><a className="on" href="/studio">Studio</a></nav>
          <div className="mk-topr">
            <div className="mk-seg" role="group" aria-label="Ad size">{(["1:1", "4:5", "9:16"] as Aspect[]).map((a) => <button key={a} className={s.aspect === a ? "on" : ""} onClick={() => up((x) => ({ ...x, aspect: a }))}>{a}</button>)}</div>
            {engines && engines.length > 0 && (
              <label className="mk-engine"><span className="sr">Image engine</span>
                <select value={engine || ""} onChange={(e) => { setEngine(e.target.value as Engine); localStorage.setItem("mk-engine", e.target.value); }}>
                  {engines.map((en) => <option key={en} value={en}>{ENGINE_NAME[en]}</option>)}
                </select>
              </label>
            )}
          </div>
        </header>
        {isFree(engine) && <div className="mk-banner free">🧪 Free test mode: images come from Puter on your own free Puter account. Switch to your own key in the menu above once you're happy with the results.</div>}

        <main className="mk-thread" aria-live="polite">
          {s.msgs.map((m) => {
            if (m.role === "me") return (
              <div key={m.id} className="mk-me">
                {m.image && <img className="mk-me-img" src={m.image} alt="Your product" />}
                {(m.text || m.chips?.length) && <div className="mk-me-b">{m.chips?.map((c) => <span key={c} className="mk-tagchip">{c}</span>)}{m.text}</div>}
              </div>
            );
            return (
              <div key={m.id} className="mk-bot">
                <span className="mk-ava" aria-hidden="true">🍳</span>
                <div className="mk-bot-b">
                  {m.kind === "text" && <><p>{m.text}</p>{m.chips && <div className="mk-chips">{m.chips.map((c) => <button key={c.act} className="mk-chip" onClick={() => chip(c.act)} disabled={busy}>{c.label}</button>)}</div>}</>}
                  {m.kind === "ref" && (
                    <div className="mk-ref">
                      {m.ref.image && <img src={m.ref.image} alt="" referrerPolicy="no-referrer" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />}
                      <div>
                        {m.ref.brand && <small>{m.ref.brand}{m.ref.format ? " · " + m.ref.format : ""}</small>}
                        {m.ref.headline && <b>“{m.ref.headline}”</b>}
                        {m.ref.angle && <p className="mk-mute">Angle: {m.ref.angle}</p>}
                        {m.ref.offer && <span className="mk-tagchip">{m.ref.offer}</span>}
                      </div>
                    </div>
                  )}
                  {m.kind === "kit" && k && <KitCard kit={k} onChange={(kit) => up((x) => ({ ...x, kit }))} />}
                  {m.kind === "products" && k && (
                    <div className="mk-prods">
                      {k.products.slice(0, 8).map((p) => (
                        <button key={p.handle} className={"mk-prod" + (s.product.image === p.image ? " on" : "")} onClick={() => pickProduct(p)} disabled={busy}>
                          <img src={proxied(p.image)} alt="" loading="lazy" /><span>{shortName(p.title)}</span>
                          {p.price != null && <small>₹{Math.round(p.price).toLocaleString("en-IN")}</small>}
                        </button>
                      ))}
                    </div>
                  )}
                  {m.kind === "brief" && <BriefCard key={m.id} live={m.id === lastBrief} remix={!!s.ref} busy={busy} picked={pickedIdeas} onTemplates={() => setPicker(true)}
                    onRemoveIdea={(id) => up((x) => ({ ...x, ideas: x.ideas.filter((y) => y !== id) }))}
                    onGo={(t, mode) => {
                      const x = sRef.current;
                      if (mode === "surprise") return makeRound((t ? t + " " : "") + "Surprise me: three clearly different directions.", t ? `🎲 Surprise me · ${t}` : "🎲 Surprise me with 3 ideas");
                      const label = t || (x.ref ? "✨ Make my version of the winning ad" : x.ideas.length ? "Make ads with these templates" : "🎲 Surprise me with 3 ideas");
                      makeRound(t || (!x.ref && !x.ideas.length ? "Surprise me: three clearly different directions." : ""), label);
                    }} />}
                  {m.kind === "round" && <Round m={m} onZoom={setZoom} onRetry={(c) => { patchCard(m.id, c.id, { status: "loading", error: undefined, started: Date.now() }); paint(m.id, c, c.job); }}
                    onEdit={(c) => { setEditing({ round: m.id, card: c.id, title: c.concept.title }); setTimeout(() => box.current?.focus(), 30); }}
                    onVary={(c) => derive(c, "variation", {})} onResize={(c, a) => derive(c, "resize", { aspect: a })} brand={k?.name || "ad"} />}
                </div>
              </div>
            );
          })}
          {reading && <div className="mk-bot"><span className="mk-ava">🍳</span><div className="mk-bot-b"><div className="mk-mini"><Pot small /><span>Reading your website: colours, fonts, products…</span></div></div></div>}
          <div ref={bottom} />
        </main>

        <div className="mk-dock">
          <div className="mk-ctx">
            {k?.name && <span className="mk-ctxchip"><i style={{ background: k.colors[0] }} />{k.name}</span>}
            {s.product.name && <span className="mk-ctxchip">{s.product.image && <img src={proxied(s.product.image)} alt="" />}{shortName(s.product.name)}{s.product.price ? ` · ₹${s.product.price}` : ""}</span>}
            {pickedIdeas.map((i) => <span key={i.id} className="mk-ctxchip idea">{i.kind === "funnel" ? "💬" : "🖼"} {i.name}<button aria-label={`Remove ${i.name}`} onClick={() => up((x) => ({ ...x, ideas: x.ideas.filter((y) => y !== i.id) }))}>×</button></span>)}
            {editing && <span className="mk-ctxchip edit">✏️ Editing “{editing.title}”<button aria-label="Stop editing" onClick={() => setEditing(null)}>×</button></span>}
          </div>
          <form className="mk-composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <textarea ref={box} rows={1} value={text} onChange={(e) => { setText(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 180) + "px"; }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
              placeholder={editing ? "What should change? e.g. make the background pink, bigger price, Hindi headline" : !k ? "Paste your website, e.g. yourbrand.com" : s.awaiting === "productName" ? "Product name and price, e.g. Turntable speaker ₹2,499" : ready ? "Describe your ad idea, or pick a template…" : "Pick a product, or tap 📎 to upload one"}
              aria-label="Message" />
            <div className="mk-tools">
              <button type="button" className="mk-tool" onClick={() => file.current?.click()} title="Upload product photo" aria-label="Upload product photo">📎</button>
              <button type="button" className="mk-tool" onClick={() => setPicker(true)} title="Templates" aria-label="Templates">🎨<span>Templates</span></button>
              <button type="button" className={"mk-tool" + (details ? " on" : "")} onClick={() => setDetails(!details)} title="Ad details" aria-label="Ad details" aria-expanded={details}>⚙<span>Details</span></button>
              <span className="mk-sp" />
              <button className="mk-sendb" aria-label="Send" disabled={busy || reading || (!text.trim() && !(ready && (s.ideas.length || s.ref)) && !editing)}>{busy ? <span className="mk-dots"><i /><i /><i /></span> : "↑"}</button>
            </div>
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
          </form>
          {details && <Details s={s} up={up} onClose={() => setDetails(false)} />}
          <p className="mk-foot">AI can make mistakes. Check text, prices and the product before you run an ad.</p>
        </div>
      </div>

      {picker && <Picker selected={s.ideas} onClose={() => setPicker(false)} onUse={(ids) => { up((x) => ({ ...x, ideas: ids })); setPicker(false); setTimeout(() => box.current?.focus(), 30); }} />}
      {zoom && <div className="mk-zoom" role="dialog" aria-label="Ad preview" onClick={() => setZoom(null)}><img src={zoom} alt="Ad preview" /><button aria-label="Close">×</button></div>}
    </div>
  );
}

// ── "What should we make?": the prompt step, with quick ideas and templates ──
const QUICK = ["Premium & minimal", "Show it being used", "Festive / Diwali", "Big bold offer", "Hinglish & fun", "Gifting for family", "Bright & colourful", "Real Indian home setting"];
function BriefCard({ live, remix, busy, picked, onTemplates, onRemoveIdea, onGo }: { live: boolean; remix: boolean; busy: boolean; picked: Idea[]; onTemplates: () => void; onRemoveIdea: (id: string) => void; onGo: (text: string, mode: "go" | "surprise") => void }) {
  const [t, setT] = useState("");
  const [sent, setSent] = useState(false);
  if (!live || sent) return <p className="mk-mute">{remix ? "Tell me what to change, then make your version." : "Describe your ad, pick a template, or let me surprise you."}</p>;
  const add = (q: string) => setT((cur) => (cur.trim() ? cur.trim().replace(/[.,]?$/, ", ") : "") + q.toLowerCase());
  const go = (mode: "go" | "surprise") => { setSent(true); onGo(t.trim(), mode); };
  return (
    <div className="mk-brief">
      <b className="mk-brief-h">{remix ? "Make your version" : "What should we make?"}</b>
      <p className="mk-mute">{remix
        ? "Describe anything you want different or added: the mood, setting, words, offer or language. Leave it empty and I'll follow the winning ad's angle with your product."
        : "Describe the static you have in mind, like a prompt. Or choose a template, or let me surprise you with 3 ideas."}</p>
      <textarea value={t} onChange={(e) => setT(e.target.value)} rows={3} aria-label="Describe your ad"
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) go("go"); }}
        placeholder={remix ? "e.g. Make it feel premium, show it on a wooden table, Hinglish headline, add 'COD available'" : "e.g. Our speaker on a Mumbai balcony at sunset, warm and nostalgic, headline about Sunday music, 20% off badge"} />
      <div className="mk-chips">{QUICK.map((q) => <button key={q} type="button" className="mk-chip sm" onClick={() => add(q)}>+ {q}</button>)}</div>
      <div className="mk-brief-row">
        <button type="button" className="mk-chip" onClick={onTemplates}>🎨 {picked.length ? "Change template" : "Choose a template"}</button>
        {picked.map((i) => <span key={i.id} className="mk-ctxchip idea">{i.kind === "funnel" ? "💬" : "🖼"} {i.name}<button aria-label={`Remove ${i.name}`} onClick={() => onRemoveIdea(i.id)}>×</button></span>)}
      </div>
      <div className="mk-brief-row end">
        <button type="button" className="mk-chip" disabled={busy} onClick={() => go("surprise")}>🎲 Surprise me</button>
        <button type="button" className="mk-primary" disabled={busy} onClick={() => go("go")}>{remix ? "✨ Make my version" : t.trim() || picked.length ? "Make 3 ads" : "Make 3 ads for me"}</button>
      </div>
    </div>
  );
}

// ── Brand kit card (editable colours) ──
function KitCard({ kit, onChange }: { kit: BrandKit; onChange: (k: BrandKit) => void }) {
  return (
    <div className="mk-kit">
      <div className="mk-kit-row">
        {kit.logo ? <img className="mk-kit-logo" src={proxied(kit.logo)} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} /> : null}
        <input className="mk-kit-name" value={kit.name} onChange={(e) => onChange({ ...kit, name: e.target.value })} aria-label="Brand name" placeholder="Brand name" />
      </div>
      <div className="mk-swatches">
        {kit.colors.map((c, i) => (
          <label key={i} className="mk-sw" style={{ background: c }} title="Tap to change">
            <input type="color" value={c} onChange={(e) => { const cs = [...kit.colors]; cs[i] = e.target.value.toUpperCase(); onChange({ ...kit, colors: cs }); }} aria-label={`Colour ${i + 1}`} />
          </label>
        ))}
      </div>
      <div className="mk-chips">
        {kit.fonts[0] && <span className="mk-tagchip">Aa {kit.fonts[0]}</span>}
        {kit.tone.map((t) => <span key={t} className="mk-tagchip soft">{t}</span>)}
      </div>
      {kit.voiceLine && <p className="mk-voice">“{kit.voiceLine}”</p>}
    </div>
  );
}

// ── A round of results ──
function Round({ m, onZoom, onRetry, onEdit, onVary, onResize, brand }: { m: Extract<Msg, { kind: "round" }>; onZoom: (s: string) => void; onRetry: (c: Card) => void; onEdit: (c: Card) => void; onVary: (c: Card) => void; onResize: (c: Card, a: Aspect) => void; brand: string }) {
  if (m.status === "thinking") return <div className="mk-mini"><Pot small /><span>{m.title}</span></div>;
  if (m.status === "error") return <p className="mk-err">{m.title} {m.error}</p>;
  return (
    <>
      <p>{m.title}</p>
      <div className={"mk-cards n" + m.cards.length}>
        {m.cards.map((c) => <AdCard key={c.id} c={c} onZoom={onZoom} onRetry={onRetry} onEdit={onEdit} onVary={onVary} onResize={onResize} brand={brand} />)}
      </div>
    </>
  );
}
function AdCard({ c, onZoom, onRetry, onEdit, onVary, onResize, brand }: { c: Card; onZoom: (s: string) => void; onRetry: (c: Card) => void; onEdit: (c: Card) => void; onVary: (c: Card) => void; onResize: (c: Card, a: Aspect) => void; brand: string }) {
  const [copied, setCopied] = useState(false);
  const [sizes, setSizes] = useState(false);
  const [secs, setSecs] = useState(0);
  useEffect(() => { if (c.status !== "loading") return; const t = setInterval(() => setSecs(Math.round((Date.now() - c.started) / 1000)), 1000); return () => clearInterval(t); }, [c.status, c.started]);
  return (
    <figure className="mk-card">
      <div className="mk-frame" style={{ aspectRatio: c.aspect.replace(":", "/") }}>
        {c.status === "loading" && <div className="mk-skel"><Pot small /><span>Cooking… {secs}s</span></div>}
        {c.status === "error" && <div className="mk-skel err"><span>{c.error}</span><button className="mk-chip" onClick={() => onRetry(c)}>Try again</button></div>}
        {c.status === "done" && c.image && <button className="mk-imgbtn" onClick={() => onZoom(c.image!)} aria-label="View large"><img src={c.image} alt={`${c.concept.title}: ${c.concept.copy.headline}`} /></button>}
      </div>
      <figcaption>
        <div className="mk-card-h"><b>{c.label || c.concept.title}</b><span className="mk-tagchip soft">{c.concept.angle}</span></div>
        {!c.label && <p className="mk-why">💡 {c.concept.why}</p>}
        {c.status === "done" && c.image && (
          <div className="mk-acts">
            <button onClick={() => download(c.image!, `${brand}_${c.concept.title}_${c.aspect.replace(":", "x")}`)} title="Download">⬇<span>Download</span></button>
            <button onClick={() => onEdit(c)} title="Edit by chatting">✏️<span>Edit</span></button>
            <button onClick={() => onVary(c)} title="Make a variation">🔁<span>Variation</span></button>
            <div className="mk-sizes">
              <button onClick={() => setSizes(!sizes)} title="Other sizes" aria-expanded={sizes}>⤢<span>Sizes</span></button>
              {sizes && <div className="mk-menu">{(["1:1", "4:5", "9:16"] as Aspect[]).filter((a) => a !== c.aspect).map((a) => <button key={a} onClick={() => { setSizes(false); onResize(c, a); }}>Make {a}</button>)}</div>}
            </div>
            <button onClick={async () => { await navigator.clipboard.writeText(c.concept.primary); setCopied(true); setTimeout(() => setCopied(false), 1400); }} title="Copy the caption">{copied ? "✓" : "📋"}<span>{copied ? "Copied" : "Caption"}</span></button>
          </div>
        )}
      </figcaption>
    </figure>
  );
}

// ── Ad details: offer, prices, trust points, language, vibe ──
function Details({ s, up, onClose }: { s: State; up: (f: (x: State) => State) => void; onClose: () => void }) {
  const set = (p: Partial<State["product"]>) => up((x) => ({ ...x, product: { ...x.product, ...p } }));
  return (
    <div className="mk-details" role="dialog" aria-label="Ad details">
      <div className="mk-details-h"><b>Ad details</b><button onClick={onClose} aria-label="Close">×</button></div>
      <div className="mk-grid2">
        <label>Brand name<input value={s.kit?.name || ""} onChange={(e) => up((x) => ({ ...x, kit: { ...(x.kit || blankKit()), name: e.target.value } }))} /></label>
        <label>Product name<input value={s.product.name} onChange={(e) => set({ name: e.target.value })} /></label>
        <label>Price ₹<input inputMode="numeric" value={s.product.price} onChange={(e) => set({ price: e.target.value })} /></label>
        <label>Old price ₹<input inputMode="numeric" value={s.product.was} onChange={(e) => set({ was: e.target.value })} placeholder="optional" /></label>
      </div>
      <label>What's special about it<input value={s.product.about} onChange={(e) => set({ about: e.target.value })} placeholder="e.g. plays vinyl + Bluetooth, wooden body" /></label>
      <div className="mk-lbl">Offer</div>
      <div className="mk-chips">{["", ...OFFERS].map((o) => <button key={o} className={"mk-chip" + (s.offer === o ? " on" : "")} onClick={() => up((x) => ({ ...x, offer: o }))}>{o || "No offer"}</button>)}</div>
      <input className="mk-inline" value={s.offer} onChange={(e) => up((x) => ({ ...x, offer: e.target.value }))} placeholder="Or type your offer" aria-label="Your offer" />
      <div className="mk-lbl">True for your store (shown only if ticked)</div>
      <div className="mk-chips">{TRUST.map((t) => <button key={t} className={"mk-chip" + (s.trust.includes(t) ? " on" : "")} onClick={() => up((x) => ({ ...x, trust: x.trust.includes(t) ? x.trust.filter((y) => y !== t) : [...x.trust, t] }))}>{s.trust.includes(t) ? "✓ " : ""}{t}</button>)}</div>
      <div className="mk-grid2">
        <div><div className="mk-lbl">Language</div><div className="mk-seg">{(Object.keys(LANGS) as Lang[]).map((l) => <button key={l} className={s.lang === l ? "on" : ""} onClick={() => up((x) => ({ ...x, lang: l }))}>{LANGS[l]}</button>)}</div></div>
        <div><div className="mk-lbl">Vibe</div><div className="mk-seg">{(Object.keys(VIBES) as Vibe[]).map((v) => <button key={v} className={s.vibe === v ? "on" : ""} onClick={() => up((x) => ({ ...x, vibe: v }))}>{VIBES[v]}</button>)}</div></div>
      </div>
    </div>
  );
}

// ── Template picker: one angle (what it says) + one look (how it's built) ──
function Picker({ selected, onClose, onUse }: { selected: string[]; onClose: () => void; onUse: (ids: string[]) => void }) {
  const [tab, setTab] = useState<"funnel" | "layout">("funnel");
  const [sel, setSel] = useState<string[]>(selected);
  const toggle = (i: Idea) => setSel((cur) => cur.includes(i.id) ? cur.filter((x) => x !== i.id) : [...cur.filter((x) => ideaById(x)?.kind !== i.kind), i.id]);
  const funnel = ALL_IDEAS.filter((i) => i.kind === "funnel"), looks = ALL_IDEAS.filter((i) => i.kind === "layout");
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  return (
    <div className="mk-modal" role="dialog" aria-label="Templates" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mk-sheet">
        <div className="mk-sheet-h"><b>Templates</b><span className="mk-mute small">Pick an angle, a look, or both.</span><button onClick={onClose} aria-label="Close">×</button></div>
        <div className="mk-seg big"><button className={tab === "funnel" ? "on" : ""} onClick={() => setTab("funnel")}>💬 Angle: what it says</button><button className={tab === "layout" ? "on" : ""} onClick={() => setTab("layout")}>🖼 Look: how it's built</button></div>
        <div className="mk-sheet-b">
          {tab === "funnel" ? (["tofu", "mofu", "bofu"] as const).map((st) => (
            <section key={st}><h3>{stageName[st]}</h3>
              <div className="mk-tgrid">{funnel.filter((i) => i.stage === st).map((i) => (
                <button key={i.id} className={"mk-tcard" + (sel.includes(i.id) ? " on" : "")} onClick={() => toggle(i)} aria-pressed={sel.includes(i.id)}>
                  <b>{i.name}</b><span className="mk-tex">{/^["“]/.test(i.example) ? i.example : `“${i.example}”`}</span><small>{i.why}</small>
                </button>))}</div>
            </section>
          )) : (
            <div className="mk-lgrid">{looks.map((i) => { const ad = introAds.find((a) => a.id === i.introId); return (
              <button key={i.id} className={"mk-lcard" + (sel.includes(i.id) ? " on" : "")} onClick={() => toggle(i)} aria-pressed={sel.includes(i.id)}>
                <div className="mk-lprev">{ad && <IntroAdCard ad={ad} />}</div><b>{i.name}</b>
              </button>); })}</div>
          )}
        </div>
        <div className="mk-sheet-f"><span className="mk-mute small">{sel.map((x) => ideaById(x)?.name).filter(Boolean).join(" + ") || "Nothing picked"}</span><button className="mk-chip" onClick={() => setSel([])}>Clear</button><button className="mk-primary" onClick={() => onUse(sel)}>Use</button></div>
      </div>
    </div>
  );
}
