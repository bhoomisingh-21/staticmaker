// GET /api/img?url=… → passes a public product photo through our own domain, so the
// browser can draw it into a downloadable static (other domains' images can't be exported).
import { publicUrl } from "@/lib/maker/safeFetch";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("url") || "";
  const u = publicUrl(raw);
  if (!u) return new Response("Bad image address", { status: 400 });
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 10000);
  try {
    const r = await fetch(u, { signal: c.signal, redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 (makestatics)", Accept: "image/png,image/webp,image/jpeg,image/svg+xml;q=0.9,*/*;q=0.5" } });
    const type = r.headers.get("content-type") || "";
    if (!r.ok || !/^image\//.test(type)) return new Response("Not an image", { status: 415 });
    const buf = await r.arrayBuffer();
    if (buf.byteLength > 8_000_000) return new Response("Image too big", { status: 413 });
    return new Response(buf, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400" } });
  } catch {
    return new Response("Couldn't load image", { status: 502 });
  } finally { clearTimeout(t); }
}
