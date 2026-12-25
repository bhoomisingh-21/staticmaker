"use client";
// Moves your saved chats and AI ads from burrow's old web address to the new one.
// Browsers keep saved data per address, so after a rename (staticmaker.vercel.app → burrowai.vercel.app) the old
// history stays behind. Open /move on the OLD address: it opens the new one and hands the history over directly
// (browser to browser, nothing goes through a server). No sign-in needed on the old address.
import { useEffect, useRef, useState } from "react";
import { getImage, putImage } from "@/lib/client/imageStore";

const KEY = "ms-history-v1";
const HOME = (process.env.NEXT_PUBLIC_SITE_URL || "https://burrowai.vercel.app").replace(/\/$/, "");
const OLD = ["https://staticmaker.vercel.app", ...(process.env.NEXT_PUBLIC_OLD_ORIGINS || "").split(",").map((x) => x.trim()).filter(Boolean)];
type Sess = { id: string; msgs?: { id?: string; role?: string; kind?: string }[] };

export default function Mover() {
  const [here, setHere] = useState("");
  const [count, setCount] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "done" | "failed">("idle");
  const [got, setGot] = useState(0);
  const stop = useRef<() => void>(() => {});
  useEffect(() => {
    setHere(location.origin);
    try { setCount((JSON.parse(localStorage.getItem(KEY) || "[]") as Sess[]).length); } catch { /* storage off */ }
    if (location.origin !== HOME) return;
    // the new address: accept history from the old one
    const on = async (e: MessageEvent) => {
      if (!OLD.includes(e.origin) || e.data?.type !== "burrow-move") return;
      const incoming = (e.data.history || []) as Sess[];
      let mine: Sess[] = []; try { mine = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { /* empty */ }
      const have = new Set(mine.map((x) => x.id));
      const add = incoming.filter((x) => x && x.id && !have.has(x.id));
      try { localStorage.setItem(KEY, JSON.stringify([...mine, ...add])); } catch { /* full */ }
      for (const [id, img] of Object.entries((e.data.images || {}) as Record<string, string>)) await putImage(id, img);
      setGot(add.length); setCount(mine.length + add.length); setState("done");
      (e.source as Window | null)?.postMessage({ type: "burrow-moved", n: add.length }, e.origin);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);

  async function send() {
    setState("sending");
    let history: Sess[] = []; try { history = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { /* empty */ }
    const images: Record<string, string> = {};
    for (const h of history) for (const m of h.msgs || []) if (m.id && (m.kind === "design" || m.kind === "shot")) { const i = await getImage(m.id); if (i) images[m.id] = i; }
    const win = window.open(`${HOME}/move?receive=1`, "_blank");
    if (!win) { setState("failed"); return; }
    let tries = 0;
    const timer = setInterval(() => { if (++tries > 120) { clearInterval(timer); setState("failed"); return; } try { win.postMessage({ type: "burrow-move", history, images }, HOME); } catch { /* not loaded yet */ } }, 1000);
    const ok = (e: MessageEvent) => { if (e.origin === HOME && e.data?.type === "burrow-moved") { clearInterval(timer); setGot(e.data.n || 0); setState("done"); } };
    window.addEventListener("message", ok);
    stop.current = () => { clearInterval(timer); window.removeEventListener("message", ok); };
  }
  useEffect(() => () => stop.current(), []);

  if (!here) return null;
  const isHome = here === HOME;
  return (
    <div>
      <p className="tl-hand" style={{ fontFamily: "var(--hand)", color: "var(--orange)", fontSize: 22 }}>move your ads</p>
      <h1 style={{ fontSize: 40, lineHeight: 1.1, margin: "8px 0 16px" }}>{isHome ? "Your ads, all in one place" : "Bring your ads to burrow's new address"}</h1>
      {isHome ? (
        state === "done" ? <p style={{ fontSize: 18 }}>✅ Moved <b>{got}</b> {got === 1 ? "chat" : "chats"} from the old address. <a href="/make">Open Make →</a></p>
          : <p style={{ fontSize: 18 }}>This is burrow&apos;s new address. To bring your old ads here, open <b>{OLD[0].replace("https://", "")}/move</b> in this same browser and tap the button there. This page will fill in by itself.</p>
      ) : (
        <>
          <p style={{ fontSize: 18 }}>burrow has moved to <b>{HOME.replace("https://", "")}</b>. Your browser keeps saved ads per address, so the <b>{count}</b> {count === 1 ? "chat" : "chats"} you made here stay here unless you move them.</p>
          {state === "done" ? <p style={{ fontSize: 18 }}>✅ Done: moved <b>{got}</b> {got === 1 ? "chat" : "chats"}. <a href={`${HOME}/make`}>Open burrow →</a></p>
            : <button className="sn-cta" style={{ marginTop: 12, fontSize: 18, padding: "14px 24px", border: 0, cursor: "pointer" }} disabled={!count || state === "sending"} onClick={send}>{state === "sending" ? "Moving… keep the new tab open" : `Move my ${count} ${count === 1 ? "chat" : "chats"} →`}</button>}
          {state === "failed" && <p style={{ color: "#b42318" }}>The new tab didn&apos;t open or didn&apos;t answer. Allow pop-ups for this site and try again.</p>}
          {!count && <p>There are no saved chats in this browser on this address.</p>}
        </>
      )}
    </div>
  );
}
