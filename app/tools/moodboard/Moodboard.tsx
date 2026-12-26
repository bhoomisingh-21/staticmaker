"use client";
// Ad mood board generator: a product link or photo in → 6 photoshoot moodboards of YOUR product out.
// Each board is one image: a 3×3 grid of nine photos in one lighting and styling direction.
// Uses the free server engine (Cloudflare). Puter needs its own account and pop-up, so it's only ever
// offered as a button when the free engine fails, never opened by itself.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Gate, ImageDrop, useDraft } from "@/components/tools/kit";
import { proxied, saveAs, shrink } from "@/lib/client/images";
import { loadPuter, puterPhoto } from "@/lib/client/puter";
import { DIRECTIONS, boardPrompt } from "@/lib/tools/moodboards";

type Board = { id: string; state: "wait" | "busy" | "done" | "err" | "locked"; image?: string; err?: string };
const FREE = 2;

async function toData(src: string) {
  if (src.startsWith("data:")) return shrink(src, 1024, 0.9);
  const r = await fetch(proxied(src));
  if (!r.ok) throw new Error("Couldn't open that product photo. Upload one instead.");
  const b = await r.blob();
  const d = await new Promise<string>((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result)); f.onerror = rej; f.readAsDataURL(b); });
  return shrink(d, 1024, 0.9);
}

export default function Moodboard() {
  const { v: f, set } = useDraft("moodboard", { link: "", name: "", custom: "" });
  const [image, setImage] = useState(""); // an uploaded photo
  const [boards, setBoards] = useState<Board[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const last = useRef({ ref: "", product: "", custom: "" }); // what the boards on screen were made from
  useEffect(() => { fetch("/api/auth/me").then((r) => r.json()).then((j) => setSignedIn(!!j.user)).catch(() => {}); }, []);
  const setB = (id: string, p: Partial<Board>) => setBoards((bs) => bs.map((b) => (b.id === id ? { ...b, ...p } : b)));

  async function one(id: string, engine: "server" | "puter" = "server"): Promise<"ok" | "signin" | "fail"> {
    const { ref, product, custom } = last.current;
    setB(id, { state: "busy", err: "" });
    try {
      if (engine === "puter") {
        const look = id === "custom" ? custom : DIRECTIONS.find((d) => d.id === id)!.look;
        setB(id, { state: "done", image: await puterPhoto("puter-gemini", boardPrompt(product, look), ref, "1:1") });
        return "ok";
      }
      const r = await fetch("/api/tools/moodboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: ref, product, direction: id, custom: id === "custom" ? custom : "", engine: "cloudflare" }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { setB(id, { state: "locked" }); return "signin"; }
      if (!r.ok || !j.image) throw new Error(j.error && j.error !== "no-engine" ? j.error : "The free engine is busy.");
      setB(id, { state: "done", image: j.image }); return "ok";
    } catch (e) {
      loadPuter().catch(() => {}); // ready, so its sign-in window can open straight from the click
      setB(id, { state: "err", err: (e as Error).message || "Couldn't make this board." });
      return "fail";
    }
  }

  async function run() {
    setErr(""); setBusy(true);
    try {
      let src = image, product = f.name.trim();
      if (!src) { // read the product page for its photo and name
        const r = await fetch("/api/tools/product?url=" + encodeURIComponent(f.link.trim())).catch(() => null);
        const j = r ? await r.json().catch(() => ({})) : {};
        if (!r?.ok || !j.images?.length) throw new Error(j.error || "Couldn't find a product photo on that page. Upload one instead.");
        src = j.images[0]; product = product || String(j.title || "").split("|")[0].trim().slice(0, 80);
      }
      last.current = { ref: await toData(src), product, custom: f.custom.trim() };
      const ids = [...DIRECTIONS.map((d) => d.id), ...(f.custom.trim() ? ["custom"] : [])];
      if (!signedIn && f.custom.trim()) ids.unshift(ids.pop()!); // their own idea first, while it's still free
      setBoards(ids.map((id) => ({ id, state: "wait" })));
      setTimeout(() => document.getElementById("tool-out")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
      for (let i = 0; i < ids.length; i++) { // the server counts the free boards
        if (await one(ids[i]) === "signin") { ids.slice(i).forEach((x) => setB(x, { state: "locked" })); break; }
      }
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  const title = (id: string) => (id === "custom" ? { name: "Your direction", blurb: last.current.custom } : DIRECTIONS.find((d) => d.id === id)!);
  const locked = boards.some((b) => b.state === "locked"), made = boards.filter((b) => b.state === "done").length;

  return (
    <div className="hg">
      <form className="tl-panel hg-form" onSubmit={(e) => { e.preventDefault(); if (!busy) run(); }}>
        <label className="tl-f"><span>Product link</span><input inputMode="url" value={f.link} onChange={(e) => { set("link", e.target.value); if (e.target.value) setImage(""); }} placeholder="yourbrand.in/products/hair-oil" /></label>
        <ImageDrop value={image} onChange={(v) => { setImage(v); if (v) set("link", ""); }} label="Or a product photo" hint="Clear, with the whole product in it" />
        <label className="tl-f"><span>Product name <small>optional</small></span><input value={f.name} maxLength={80} onChange={(e) => set("name", e.target.value)} placeholder="Taken from the link if empty" /></label>
        <label className="tl-f"><span>Your own direction <small>optional</small></span><input value={f.custom} maxLength={300} onChange={(e) => set("custom", e.target.value)} placeholder="e.g. monsoon, rain on glass, deep greens" /></label>
        <button className="tl-btn wide" type="submit" disabled={busy || (!f.link.trim() && !image)}>{busy ? "Making your boards…" : "Make my mood boards"}</button>
      </form>

      <section className="hg-out" id="tool-out" aria-live="polite">
        {err && <p className="tl-err" role="alert">{err}</p>}
        {!boards.length && <div className="tl-empty"><h2>The six looks</h2><dl>{DIRECTIONS.map((d) => <div key={d.id}><dt>{d.name}</dt><dd>{d.blurb}</dd></div>)}</dl><p className="tl-fine">AI can get small label text wrong. Check it before you share a board.</p></div>}
        {locked && <Gate slug="moodboard" title={made ? `Sign in to see the other ${boards.length - made}` : "Sign in to make more boards"} />}
        {!!made || !locked ? (
          <div className="mb-boards">
            {boards.filter((b) => b.state !== "locked").map((b) => {
              const d = title(b.id);
              return (
                <article key={b.id} className="mb-board">
                  <div className="mb-img">
                    {b.state === "done" && b.image && <img src={b.image} alt={`${d.name} mood board: nine photos of your product`} />}
                    {b.state === "busy" && <p><span className="spin" />Making nine photos…</p>}
                    {b.state === "wait" && <p>Up next</p>}
                    {b.state === "err" && <p>{b.err}<button className="kc" type="button" onClick={() => one(b.id)}>Try again</button><button className="kc" type="button" onClick={() => one(b.id, "puter")}>Use Puter (free account)</button></p>}
                  </div>
                  <footer><div><h2>{d.name}</h2><p>{d.blurb}</p></div>{b.state === "done" && b.image && <button className="kc" type="button" onClick={() => saveAs(b.image!, `moodboard-${b.id}.${b.image!.startsWith("data:image/jpeg") ? "jpg" : "png"}`)}>Download</button>}</footer>
                </article>
              );
            })}
          </div>
        ) : null}
        {!!made && !busy && <Link className="tl-link" href="/make">Make ads for this product →</Link>}
      </section>
    </div>
  );
}
