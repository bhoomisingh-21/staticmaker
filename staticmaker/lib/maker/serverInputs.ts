// Server-only helpers shared by /api/concepts and /api/generate.
import { getBytes } from "./safeFetch";
import type { InImage } from "@/lib/ai/imageEngines";

// An image the page sent: either a data: URL (an upload or a previous result) or a public web address
export async function resolveImage(src: unknown): Promise<InImage | null> {
  if (typeof src !== "string" || !src) return null;
  const m = src.match(/^data:(image\/(?:png|jpe?g|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (m) return m[2].length < 9_000_000 ? { mime: m[1].replace("jpg", "jpeg"), b64: m[2] } : null;
  if (/^https?:\/\//i.test(src)) return getBytes(src);
  return null;
}

// Only this site's own pages may call the paid routes (stops other sites hot-linking your key).
// Optional per-visitor cap: set MAKER_MAX_IMAGES_PER_HOUR (0 or unset = unlimited).
const hits = new Map<string, number[]>();
export function guard(req: Request, cost = 0): string | null {
  const site = req.headers.get("sec-fetch-site");
  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (site && site !== "same-origin") return "Not allowed.";
  if (origin && host && new URL(origin).host !== host) return "Not allowed.";
  const max = Number(process.env.MAKER_MAX_IMAGES_PER_HOUR || 0);
  if (max > 0 && cost > 0) {
    const ip = (req.headers.get("x-forwarded-for") || "anon").split(",")[0].trim();
    const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
    if (list.length + cost > max) return "You've made a lot of ads this hour. Please try again a little later.";
    for (let i = 0; i < cost; i++) list.push(now);
    hits.set(ip, list);
  }
  return null;
}
