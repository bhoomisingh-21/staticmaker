// Server-side fetch for public websites only. Blocks local/private addresses so the
// brand reader and image proxy can't be pointed at internal machines.
const PRIVATE = /^(localhost|0\.0\.0\.0|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?|.*\.local$|.*\.internal$)/i;

export function publicUrl(raw: string): URL | null {
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw.trim() : "https://" + raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    // MAKER_ALLOW_LOCAL=1 is for local testing only; never set it in production
    if (process.env.MAKER_ALLOW_LOCAL !== "1" && (PRIVATE.test(u.hostname) || !u.hostname.includes("."))) return null;
    return u;
  } catch {
    return null;
  }
}

export async function getText(url: string, ms = 9000, max = 1_500_000): Promise<string | null> {
  const u = publicUrl(url);
  if (!u) return null;
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(u, { signal: c.signal, redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 (makestatics brand reader)", Accept: "text/html,application/json,text/css,*/*" } });
    if (!r.ok) return null;
    const text = await r.text();
    return text.slice(0, max);
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export async function getJson<T = unknown>(url: string, ms = 9000): Promise<T | null> {
  const t = await getText(url, ms);
  if (!t) return null;
  try { return JSON.parse(t) as T; } catch { return null; }
}

// Binary download (product photos, reference ads) for the image engines. Public addresses only.
export async function getBytes(url: string, ms = 12000, max = 8_000_000): Promise<{ mime: string; b64: string } | null> {
  const u = publicUrl(url);
  if (!u) return null;
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(u, { signal: c.signal, redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 (makestatics)", Accept: "image/*" } });
    const mime = (r.headers.get("content-type") || "").split(";")[0].trim();
    if (!r.ok || !/^image\/(png|jpe?g|webp)$/i.test(mime)) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > max) return null;
    return { mime: mime.replace("jpg", "jpeg"), b64: buf.toString("base64") };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
