"use client";
// Ad mood board generator: a product link or photo in → 6 photoshoot moodboards of YOUR product out.
// Each board is one image: a 3×3 grid of nine photos in one lighting and styling direction.
// Uses the best image engine available (your keys, then free Nano Banana in the browser, then free FLUX).
// Two boards are free without signing in.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ImageDrop } from "@/components/tools/kit";
import { proxied, saveAs, shrink } from "@/lib/client/images";
import { puterPhoto } from "@/lib/client/puter";
import { DIRECTIONS, boardPrompt } from "@/lib/tools/moodboards";

type Board = { id: string; state: "wait" | "busy" | "done" | "err" | "locked"; image?: string; err?: string };
const SERVER = ["cloudflare"]; // the only server engine this free tool may use
const FREE = 2;

async function toData(src: string) {
  if (src.startsWith("data:")) return shrink(src, 1024, 0.9);
  const b = await (await fetch(proxied(src))).blob();
  const d = await new Promise<string>((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result)); f.onerror = rej; f.readAsDataURL(b); });
  return shrink(d, 1024, 0.9);
}

export default function Moodboard() {
  const [link, setLink] = useState("");
  const [image, setImage] = useState("");
  const [name, setName] = useState("");
  const [custom, setCustom] = useState("");
  const [boards, setBoards] = useState<Board[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [order, setOrder] = useState<string[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    // a free tool: only free engines, never your paid OpenAI/Gemini keys
    fetch("/api/engines").then((r) => r.json()).then((j) => setOrder((j.photo || []).filter((e: string) => !["openai", "gemini"].includes(e)))).catch(() => setOrder(["puter-gemini"]));
    fetch("/api/auth/me").then((r) => r.json()).then((j) => setSignedIn(!!j.user)).catch(() => {});
  }, []);
  const setB = (id: string, p: Partial<Board>) => setBoards((bs) => bs.map((b) => (b.id === id ? { ...b, ...p } : b)));

  // One board on the first engine that works
  async function one(id: string, ref: string, product: string): Promise<"ok" | "signin" | "fail"> {
    const look = id === "custom" ? custom : DIRECTIONS.find((d) => d.id === id)!.look;
    setB(id, { state: "busy" });
    let last = "";
    for (const eng of order.length ? order : ["puter-gemini"]) {
      try {
        if (SERVER.includes(eng)) {
          const r = await fetch("/api/tools/moodboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: ref, product, direction: id, custom: id === "custom" ? custom : "", engine: eng }) });
          const j = await r.json().catch(() => ({}));
          if (r.status === 401) { setB(id, { state: "locked" }); return "signin"; }
          if (!r.ok) throw new Error(j.error || "That engine didn't answer.");
          setB(id, { state: "done", image: j.image }); return "ok";
        }
        const img = await puterPhoto(eng, boardPrompt(product, look), ref, "1:1");
        setB(id, { state: "done", image: img }); return "ok";
      } catch (e) { last = (e as Error).message; }
    }
    setB(id, { state: "err", err: last || "Couldn't make this board. Try again." });
    return "fail";
  }

  async function run() {
    setErr("");
    let ref = image, product = name.trim();
    try {
      setBusy(true);
      if (!ref && link.trim()) { // read the product page for its photo and name
        const r = await fetch("/api/product?url=" + encodeURIComponent(link.trim()));
        const j = await r.json();
        if (!r.ok || !j.images?.length) throw new Error(j.error || "Couldn't find a product photo on that page. Upload one instead.");
        ref = j.images[0]; if (!product) product = String(j.title || "").split("|")[0].trim().slice(0, 80);
        setImage(ref); if (!name) setName(product);
      }
      if (!ref) throw new Error("Paste your product link or upload a product photo first.");
      const data = await toData(ref);
      const ids = [...DIRECTIONS.map((d) => d.id), ...(custom.trim() ? ["custom"] : [])];
      setBoards(ids.map((id) => ({ id, state: "wait" })));
      let made = 0;
      let anonDone = 0; try { anonDone = Number(localStorage.getItem("bt_mb_local") || 0); } catch { /* private mode */ }
      for (const id of ids) {
        if (!signedIn && anonDone + made >= FREE) { setB(id, { state: "locked" }); continue; }
        const r = await one(id, data, product);
        if (r === "ok") made++;
        if (r === "signin") { ids.slice(ids.indexOf(id) + 1).forEach((x) => setB(x, { state: "locked" })); break; }
      }
      if (!signedIn) try { localStorage.setItem("bt_mb_local", String(anonDone + made)); } catch { /* private mode */ }
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  const title = (id: string) => id === "custom" ? { name: "Your direction", emoji: "✍️", blurb: custom } : DIRECTIONS.find((d) => d.id === id)!;
  const locked = boards.some((b) => b.state === "locked");

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (!busy) run(); }}>
        <label className="tl-f"><span>Your product link</span><input value={link} onChange={(e) => { setLink(e.target.value); if (e.target.value) setImage(""); }} placeholder="e.g. yourbrand.in/products/onion-hair-oil" /></label>
        <p className="mb-or">or</p>
        <ImageDrop value={image.startsWith("data:") ? image : ""} onChange={(v) => { setImage(v); if (v) setLink(""); }} label="Upload a product photo" hint="A clear photo of the product works best." />
        <label className="tl-f"><span>Product name <small>optional</small></span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Onion hair oil, 200 ml" /></label>
        <label className="tl-f"><span>Add your own direction <small>optional</small></span><input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. monsoon, rain on glass, deep greens" /></label>
        <button className="tl-btn wide" type="submit" disabled={busy || (!link.trim() && !image)}>{busy ? "Shooting your boards…" : "🎨 Make my mood boards"}</button>
        <p className="tl-fine">6 directions, each a 3×3 photoshoot of your real product.{signedIn ? "" : " The first 2 are free without signing in."}</p>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {err && <p className="tl-err" role="alert">{err}</p>}
        {!boards.length && !err && (
          <div className="tl-panel hg-empty">
            <p className="tl-hand">what you get</p>
            <div className="mb-dirs">{DIRECTIONS.map((d) => <div key={d.id}><i>{d.emoji}</i><b>{d.name}</b><span>{d.blurb}</span></div>)}</div>
            <p className="tl-fine">Each board is nine photos of your own product in one look, so you can pick a direction before a shoot or an ad. Check small label text before you share a board: AI can get fine print wrong.</p>
          </div>
        )}
        {!!boards.length && (
          <div className="mb-boards">
            {boards.map((b) => {
              const d = title(b.id);
              return (
                <article key={b.id} className={"tl-panel mb-board " + b.state}>
                  <header><i>{d.emoji}</i><div><b>{d.name}</b><span>{d.blurb}</span></div></header>
                  <div className="mb-img">
                    {b.state === "done" && b.image && <img src={b.image} alt={`${d.name} mood board`} />}
                    {(b.state === "busy" || b.state === "wait") && <div className="mb-wait"><span className="mb-spin" />{b.state === "busy" ? "Shooting nine photos…" : "Waiting its turn"}</div>}
                    {b.state === "err" && <div className="mb-wait">{b.err}<button className="tl-ghost" type="button" onClick={async () => { if (image) one(b.id, await toData(image), name); }}>Try again</button></div>}
                    {b.state === "locked" && <div className="mb-wait locked">🔒 Sign in free to see this board</div>}
                  </div>
                  {b.state === "done" && b.image && (
                    <footer><button className="tl-ghost" type="button" onClick={() => saveAs(b.image!, `moodboard-${b.id}.png`)}>⬇ Download</button><Link className="tl-ghost" href="/make">Make ads in this look →</Link></footer>
                  )}
                </article>
              );
            })}
          </div>
        )}
        {locked && <div className="tl-panel hg-gate"><span className="hg-gate-e" aria-hidden="true">🐰</span><h2>Your first 2 boards are ready.</h2><p>Log in or sign up with Google to see the other directions. Still free.</p><Link className="tl-btn" href="/signin?next=/tools/moodboard">Sign in to see all 6 →</Link></div>}
      </section>
    </div>
  );
}
