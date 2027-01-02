// GET /api/competitors?q=<product>&about=&brand=&site= → static ads running RIGHT NOW in India for the same kind of
// product, from Meta's Ad Library, each with the brand running it and how many days it has run (longest first:
// an ad a brand keeps paying for is one that works). Read through Apify (APIFY_TOKEN in Vercel; its free plan's
// monthly credit covers a few hundred searches). Nothing for the person using Make to set up or install.
// Without APIFY_TOKEN it answers { off: true }. Make shows proven formats from its own library at once either way,
// and adds the live ads below them when the read finishes (a minute or two the first time, instant after).
import { NextResponse } from "next/server";
import { copyJsonStrict, hasCopywriter } from "@/lib/ai/text";
import { guard } from "@/lib/maker/serverInputs";
import type { CompAd } from "@/lib/maker/ideas";

export const runtime = "nodejs";
export const maxDuration = 30;


const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const STOP = new Set(["the", "and", "for", "with", "of", "a", "an", "set", "pack", "combo", "new", "customisable", "customizable", "personalised", "personalized", "premium", "original"]);

function plainWords(name: string) {
  const plain = name.replace(/[™®©]/g, "").replace(/\(.*?\)/g, " ").replace(/\|.*$/, "").replace(/\s+/g, " ").trim();
  const base = plain.toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
  return { queries: [base.slice(-3).join(" ") || plain, base.slice(-2).join(" ")].filter((x, i, a) => x && a.indexOf(x) === i), words: base.slice(-3) };
}
// what a shopper would search, and the words a relevant ad would contain (the Ad Library's own matching is loose)
async function searchWords(name: string, about: string): Promise<{ queries: string[]; words: string[] }> {
  const plain = name.replace(/[™®©]/g, "").replace(/\(.*?\)/g, " ").replace(/\|.*$/, "").replace(/\s+/g, " ").trim();
  const fallback = plainWords(name);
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

const BASE = () => process.env.APIFY_API_BASE || "https://api.apify.com";
const TOKEN = () => process.env.APIFY_TOKEN?.trim() || "";
async function call(path: string, init: RequestInit = {}, ms = 12000): Promise<unknown> {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(BASE() + path, { ...init, signal: ctl.signal, headers: { Authorization: "Bearer " + TOKEN(), "Content-Type": "application/json" } });
    if (!r.ok) return null;
    return await r.json().catch(() => null);
  } catch { return null; } finally { clearTimeout(tm); }
}
// start one Ad Library read: only ads still running that started at least 30 days ago (a brand keeps paying only
// for an ad that sells), so every one is a winner, not a test from last week; it runs on Apify for a minute or two, and Make checks back (never waits on it)
async function startRun(query: string): Promise<string> {
  const actor = process.env.APIFY_ADS_ACTOR || "blackfalcondata~facebook-ads-library-scraper";
  const j = await call(`/v2/acts/${actor}/runs?timeout=90`, { method: "POST", body: JSON.stringify({ query, country: "IN", activeStatus: "ACTIVE", mediaType: "IMAGE", maxResults: 30, sortBy: "MOST_IMPRESSIONS", startDateMax: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10) }) }) as { data?: { id?: string } } | null;
  return String(j?.data?.id || "");
}
const RUN_ID = /^[A-Za-z0-9]{8,32}$/;
const OVER = new Set(["SUCCEEDED", "FAILED", "TIMED-OUT", "TIMING-OUT", "ABORTED", "ABORTING"]);

function pick(rows: Row[][], words: string[], brand: string, site: string): CompAd[] {
  const seen = new Set<string>(), per = new Map<string, number>(), out: CompAd[] = [];
  const own = (a: CompAd) => (brand && a.brand.toLowerCase().replace(/\s+/g, "").includes(brand.replace(/\s+/g, ""))) || (site && a.domain.includes(site.split(".")[0]));
  const fits = (a: CompAd) => { const t = `${a.title} ${a.text} ${a.brand} ${a.domain}`.toLowerCase(); return words.some((w) => t.includes(w)); };
  for (const list of rows) {
    const ads = list.map(norm).filter((a): a is CompAd => !!a && !!a.brand && !own(a));
    const good = words.length ? ads.filter(fits) : ads;
    for (const a of (good.length >= 4 ? good : ads)) {
      const k = a.img.split("?")[0]; if (seen.has(a.id) || seen.has(k)) continue;
      if ((per.get(a.brand) || 0) >= 3) continue; // a few from each brand, so it's a spread of competitors
      seen.add(a.id); seen.add(k); per.set(a.brand, (per.get(a.brand) || 0) + 1); out.push(a);
    }
  }
  return out.filter((a) => a.days >= 21).sort((a, b) => Number(b.active) - Number(a.active) || b.days - a.days).slice(0, 36); // new ads are tests, not winners
}

// The Ad Library matches words loosely ("plush toy" finds dog toys): an AI reads each ad's words and keeps only ads
// for the same kind of product. One short text call; when it can't answer, the word match stands.
async function sameKind(ads: CompAd[], product: string): Promise<CompAd[]> {
  if (!product || !ads.length || !hasCopywriter()) return ads;
  try {
    const list = ads.map((a, i) => `${i}. ${a.brand}: ${clip(`${a.title} ${a.text}`, 140)}`).join("\n");
    const r = await copyJsonStrict<{ keep?: number[] }>(`Our product: "${product}".
Below are other brands' ads. Keep ONLY the ads that sell the same kind of product to the same kind of buyer (for a baby plush toy: baby soothers and plush toys, not pet toys; for a bracelet: jewellery, not clothes).
${list}
Reply JSON: {"keep":[numbers]}`, { type: "OBJECT" }, 0, 200);
    const keep = new Set((r.keep || []).map(Number));
    return ads.filter((_, i) => keep.has(i));
  } catch { return ads; }
}

// GET ?q=… starts the reads and answers at once with their ids; GET ?runs=… says whether they're done, with the ads.
export async function GET(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  if (!TOKEN()) return NextResponse.json({ off: true, ads: [] });
  const u = new URL(req.url).searchParams;
  const brand = clip(u.get("brand"), 60).toLowerCase(), site = clip(u.get("site"), 120).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  const runs = (u.get("runs") || "").split(",").filter((x) => RUN_ID.test(x)).slice(0, 2);
  if (runs.length) {
    const last = u.get("final") === "1"; // Make's last look (about 2 minutes in): use whatever the reads found so far
    const words = (u.get("words") || "").split(",").map((w) => clip(w, 20).toLowerCase()).filter((w) => w.length > 2).slice(0, 8);
    const st = await Promise.all(runs.map(async (id) => {
      const r = await call(`/v2/actor-runs/${id}`) as { data?: { status?: string } } | null;
      const status = String(r?.data?.status || "");
      const over = OVER.has(status) || !r || last; // an unreadable run counts as over, so Make never waits on it
      const items = OVER.has(status) || (last && r) ? await call(`/v2/actor-runs/${id}/dataset/items?clean=true&limit=60`, {}, 15000) : null;
      return { over, rows: Array.isArray(items) ? items as Row[] : [] };
    }));
    const done = st.every((x) => x.over);
    let ads = pick(st.map((x) => x.rows), words, brand, site);
    if (done) ads = await sameKind(ads, clip(u.get("q"), 140)); // only ads for the same kind of product, checked once at the end
    if (done && ads.length < 4) ads = []; // a few loose matches aren't worth showing: the templates are enough
    return NextResponse.json({ done, ads }, { headers: done && ads.length ? { "Cache-Control": "public, s-maxage=86400" } : { "Cache-Control": "no-store" } });
  }
  const name = clip(u.get("q"), 140), about = clip(u.get("about"), 400);
  if (!name) return NextResponse.json({ error: "No product." }, { status: 400 });
  const { queries, words } = await Promise.race([searchWords(name, about), new Promise<{ queries: string[]; words: string[] }>((r) => setTimeout(() => r(plainWords(name)), 8000))]);
  const ids = (await Promise.all(queries.slice(0, 2).map(startRun))).filter(Boolean);
  if (!ids.length) return NextResponse.json({ ads: [], queries, note: "Couldn't start the Ad Library read." }, { headers: { "Cache-Control": "no-store" } });
  // the same product within a day reuses these reads (Apify keeps their results for days), so it's instant the next time
  return NextResponse.json({ runs: ids, words, queries }, { headers: { "Cache-Control": "public, s-maxage=86400" } });
}
