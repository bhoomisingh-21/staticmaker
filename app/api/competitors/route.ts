// GET /api/competitors?q=<product>&about=&brand=&site= → static ads running RIGHT NOW in India for the same kind of
// product, from Meta's Ad Library, each with the brand running it and how many days it has run (longest first:
// an ad a brand keeps paying for is one that works). Read through Apify (APIFY_TOKEN in Vercel; its free plan's
// monthly credit covers a few hundred searches). Nothing for the person using Make to set up or install.
// Without APIFY_TOKEN it answers { off: true } and Make shows proven formats from its own library instead.
import { NextResponse } from "next/server";
import { copyJsonStrict, hasCopywriter } from "@/lib/ai/text";
import { guard } from "@/lib/maker/serverInputs";
import type { CompAd } from "@/lib/maker/ideas";

export const runtime = "nodejs";
export const maxDuration = 60;


const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const STOP = new Set(["the", "and", "for", "with", "of", "a", "an", "set", "pack", "combo", "new", "customisable", "customizable", "personalised", "personalized", "premium", "original"]);

// what a shopper would search, and the words a relevant ad would contain (the Ad Library's own matching is loose)
async function searchWords(name: string, about: string): Promise<{ queries: string[]; words: string[] }> {
  const plain = name.replace(/[™®©]/g, "").replace(/\(.*?\)/g, " ").replace(/\|.*$/, "").replace(/\s+/g, " ").trim();
  const base = plain.toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
  const fallback = { queries: [base.slice(-3).join(" ") || plain, base.slice(-2).join(" ")].filter((x, i, a) => x && a.indexOf(x) === i), words: base.slice(-3) };
  if (!hasCopywriter()) return fallback;
  try {
    const r = await copyJsonStrict<{ queries?: string[]; words?: string[] }>(`An Indian D2C product: "${plain}".${about ? ` About it: ${about.slice(0, 300)}` : ""}
1) Give 2 short search phrases (2 or 3 words each) that would find OTHER brands' Facebook/Instagram ads for this exact kind of product in India, the way those brands describe it (e.g. for a music player fridge magnet: "spotify magnet", "song photo magnet"). Never the brand name.
2) Give 6 single words that an ad for this kind of product would almost surely contain (e.g. magnet, song, spotify, photo, fridge, gift).
Reply JSON: {"queries":["",""],"words":["","","","","",""]}`, { type: "OBJECT" }, 0.3, 300);
    const queries = (r.queries || []).map((x) => clip(x, 40).toLowerCase()).filter(Boolean).slice(0, 2);
    const words = (r.words || []).map((x) => clip(x, 20).toLowerCase()).filter((w) => w.length > 2).slice(0, 8);
    return queries.length ? { queries, words: words.length ? words : fallback.words } : fallback;
  } catch { return fallback; }
}

type Row = Record<string, unknown>;
const first = (...v: unknown[]) => { for (const x of v) { if (Array.isArray(x) && x.length) { const y = x[0] as unknown; if (typeof y === "string") return y; if (y && typeof y === "object") { const o = y as Row; const u = o.original_image_url || o.resized_image_url || o.image_url || o.url; if (typeof u === "string") return u; } } else if (typeof x === "string" && x) return x; } return ""; };

function norm(r: Row): CompAd | null {
  const fmt = String(r.display_format || r.creative_type || "").toUpperCase();
  const img = first(r.image_urls, r.images, r.original_image_url, r.resized_image_url, r.cards, fmt.includes("VIDEO") ? "" : r.primary_media_url);
  if (!img || /\.mp4(\?|$)/.test(img)) return null;
  const start = Date.parse(String(r.start_date || "")), days = Number(r.days_running) || (start ? Math.max(1, Math.round((Date.now() - start) / 864e5)) : 0);
  return {
    id: String(r.ad_archive_id || r.id || r.creative_hash || img).slice(0, 40), brand: clip(r.page_name || r.pageName, 60), img, days, active: r.is_active !== false,
    title: clip(r.resolved_title || r.title, 120), text: clip(r.resolved_body || r.body || r.text, 300), url: clip(r.library_url || r.sourceUrl, 200), domain: clip(r.landing_domain, 80),
  };
}

async function apify(query: string): Promise<Row[]> {
  const token = process.env.APIFY_TOKEN?.trim(); if (!token) return [];
  const actor = process.env.APIFY_ADS_ACTOR || "blackfalcondata~facebook-ads-library-scraper";
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 50000);
  try {
    const r = await fetch(`${process.env.APIFY_API_BASE || "https://api.apify.com"}/v2/acts/${actor}/run-sync-get-dataset-items?timeout=50`, {
      method: "POST", signal: ctl.signal, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ query, country: "IN", activeStatus: "ACTIVE", mediaType: "IMAGE", maxResults: 30, sortBy: "MOST_IMPRESSIONS" }),
    });
    if (!r.ok) return [];
    const j = await r.json().catch(() => []);
    return Array.isArray(j) ? j : Array.isArray(j?.items) ? j.items : [];
  } catch { return []; } finally { clearTimeout(tm); }
}

export async function GET(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  if (!process.env.APIFY_TOKEN?.trim()) return NextResponse.json({ off: true, ads: [] });
  const u = new URL(req.url).searchParams;
  const name = clip(u.get("q"), 140), about = clip(u.get("about"), 400), brand = clip(u.get("brand"), 60).toLowerCase(), site = clip(u.get("site"), 120).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  if (!name) return NextResponse.json({ error: "No product." }, { status: 400 });
  const { queries, words } = await searchWords(name, about);
  const seen = new Set<string>(), per = new Map<string, number>(), out: CompAd[] = [];
  const own = (a: CompAd) => (brand && a.brand.toLowerCase().replace(/\s+/g, "").includes(brand.replace(/\s+/g, ""))) || (site && a.domain.includes(site.split(".")[0]));
  const fits = (a: CompAd) => { const t = `${a.title} ${a.text} ${a.brand} ${a.domain}`.toLowerCase(); return words.some((w) => t.includes(w)); };
  for (const q of queries) {
    const rows = (await apify(q)).map(norm).filter((a): a is CompAd => !!a && !!a.brand && !own(a));
    const good = rows.filter(fits);
    for (const a of (good.length >= 4 ? good : rows)) {
      const k = a.img.split("?")[0]; if (seen.has(a.id) || seen.has(k)) continue;
      if ((per.get(a.brand) || 0) >= 3) continue; // a few from each brand, so it's a spread of competitors
      seen.add(a.id); seen.add(k); per.set(a.brand, (per.get(a.brand) || 0) + 1); out.push(a);
    }
    if (out.length >= 12) break; // the second search only when the first found too few
  }
  out.sort((a, b) => Number(b.active) - Number(a.active) || b.days - a.days);
  return NextResponse.json({ ads: out.slice(0, 36), queries }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" } });
}
