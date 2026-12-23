// Ads made in the old Studio (and the old /make) live in the browser's IndexedDB.
// /make reads them so they show up in its history, with their AI images.
import type { BrandKit } from "@/lib/maker/brandParse";

const DB = "makestatics", STORE = "chats";
type Light = { id: string; title: string; updated: number; thumb?: string };
type Card = { status: string; image?: string; label?: string; concept?: { name?: string; headline?: string } };
type OldMsg =
  | { id: string; role: "me"; text?: string; image?: string }
  | { id: string; role: "bot"; kind: string; text?: string; title?: string; cards?: Card[] };
export type OldChat = {
  id: string; title: string; updated: number; thumb?: string;
  state: { kit: BrandKit | null; product: { name: string; price: string; was: string; about: string; image: string }; msgs: OldMsg[]; lang?: string };
};

function open(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: "id" }); };
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch { res(null); }
  });
}
export async function listStudio(): Promise<Light[]> {
  const d = await open(); if (!d) return [];
  return new Promise((res) => {
    try {
      const r = d.transaction(STORE).objectStore(STORE).getAll();
      r.onsuccess = () => res((r.result as OldChat[]).filter((c) => c.state?.msgs?.length).map(({ id, title, updated, thumb }) => ({ id, title, updated, thumb })));
      r.onerror = () => res([]);
    } catch { res([]); }
  });
}
export async function getStudio(id: string): Promise<OldChat | null> {
  const d = await open(); if (!d) return null;
  return new Promise((res) => { try { const r = d.transaction(STORE).objectStore(STORE).get(id); r.onsuccess = () => res((r.result as OldChat) || null); r.onerror = () => res(null); } catch { res(null); } });
}
export async function deleteStudio(id: string) {
  const d = await open(); if (!d) return;
  try { d.transaction(STORE, "readwrite").objectStore(STORE).delete(id); } catch { /* ignore */ }
}

// The old chat as plain pieces /make can show: what was said, and the finished images
export type StudioPiece =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "text"; text: string }
  | { id: string; kind: "images"; text: string; imgs: { src: string; label: string }[] };
export function studioPieces(c: OldChat): StudioPiece[] {
  const out: StudioPiece[] = [];
  for (const m of c.state.msgs || []) {
    if (m.role === "me") { if (m.text) out.push({ id: "s-" + m.id, kind: "user", text: m.text }); continue; }
    if (m.kind === "text" && m.text) out.push({ id: "s-" + m.id, kind: "text", text: m.text });
    if (m.kind === "round") {
      const imgs = (m.cards || []).filter((k) => k.status === "done" && k.image).map((k) => ({ src: k.image!, label: k.label || k.concept?.name || k.concept?.headline || "Ad" }));
      if (imgs.length) out.push({ id: "s-" + m.id, kind: "images", text: m.title || "AI ads", imgs });
    }
  }
  return out;
}
