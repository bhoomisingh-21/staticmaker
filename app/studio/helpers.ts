// Small browser helpers for /make: image resizing/cropping, downloads and the saved chats (IndexedDB).
import type { Aspect } from "@/lib/maker/artDirector";

const RATIO: Record<Aspect, number> = { "1:1": 1, "4:5": 4 / 5, "9:16": 9 / 16 };

export function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

// Uploads and images sent back for edits are shrunk first (fast, and under the server's size limit)
export async function shrink(src: string, max = 1280, q = 0.9): Promise<string> {
  const i = await loadImg(src);
  const s = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s);
  const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", q);
}
export const fileToData = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });

// If an engine returned a slightly different shape (e.g. 2:3 for 4:5), centre-crop to the exact ratio
export async function cropTo(src: string, aspect: Aspect): Promise<string> {
  const i = await loadImg(src);
  const want = RATIO[aspect], have = i.naturalWidth / i.naturalHeight;
  if (Math.abs(have - want) / want < 0.02) return src;
  let w = i.naturalWidth, h = i.naturalHeight;
  if (have > want) w = Math.round(h * want); else h = Math.round(w / want);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  c.getContext("2d")!.drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - h) / 2, w, h, 0, 0, w, h);
  return c.toDataURL("image/jpeg", 0.95);
}

export function download(src: string, name: string) {
  const a = document.createElement("a"); a.href = src; a.download = name.replace(/[^a-z0-9._-]+/gi, "-") + ".jpg"; a.click();
}

export const proxied = (src: string) => (!src ? "" : /^(blob:|data:|\/)/.test(src) ? src : "/api/img?url=" + encodeURIComponent(src));
export const uid = () => Math.random().toString(36).slice(2, 10);
export const looksLikeSite = (t: string) => /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t.trim());

// ── Saved chats (this browser only) ──
const DB = "makestatics", STORE = "chats";
function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
export async function saveChat(chat: { id: string; title: string; updated: number; thumb?: string; state: unknown }) {
  try { const d = await db(); d.transaction(STORE, "readwrite").objectStore(STORE).put(chat); } catch { /* private mode: skip */ }
}
export async function listChats(): Promise<{ id: string; title: string; updated: number; thumb?: string }[]> {
  try {
    const d = await db();
    return await new Promise((res) => {
      const r = d.transaction(STORE).objectStore(STORE).getAll();
      r.onsuccess = () => res((r.result as { id: string; title: string; updated: number; thumb?: string }[]).map(({ id, title, updated, thumb }) => ({ id, title, updated, thumb })).sort((a, b) => b.updated - a.updated));
      r.onerror = () => res([]);
    });
  } catch { return []; }
}
export async function getChat<T>(id: string): Promise<T | null> {
  try { const d = await db(); return await new Promise((res) => { const r = d.transaction(STORE).objectStore(STORE).get(id); r.onsuccess = () => res((r.result as T) || null); r.onerror = () => res(null); }); } catch { return null; }
}
export async function deleteChat(id: string) {
  try { const d = await db(); d.transaction(STORE, "readwrite").objectStore(STORE).delete(id); } catch { /* ignore */ }
}
