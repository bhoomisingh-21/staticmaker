// Big images (AI ads) are kept in the browser's IndexedDB, so history can bring them back
// (localStorage is too small for them).
const DB = "makestatics-images", STORE = "imgs";
function open(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch { res(null); }
  });
}
export async function putImage(id: string, dataUrl: string) {
  const d = await open(); if (!d) return;
  try { d.transaction(STORE, "readwrite").objectStore(STORE).put(dataUrl, id); } catch { /* full or blocked */ }
}
export async function getImage(id: string): Promise<string | null> {
  const d = await open(); if (!d) return null;
  return new Promise((res) => { try { const r = d.transaction(STORE).objectStore(STORE).get(id); r.onsuccess = () => res((r.result as string) || null); r.onerror = () => res(null); } catch { res(null); } });
}
export async function dropImage(id: string) {
  const d = await open(); if (!d) return;
  try { d.transaction(STORE, "readwrite").objectStore(STORE).delete(id); } catch { /* ignore */ }
}
