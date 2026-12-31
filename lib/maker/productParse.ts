// Reads ONE product from a product-page address: title, price, MRP and every product photo.
// Order of trust: Shopify's own product JSON → schema.org Product data (JSON-LD) → Open Graph tags →
// the page itself (its heading, prices and photos) for custom-built stores that have none of those.
// Pure parsing lives here; app/api/product/route.ts does the fetching.
import { absolute, meta } from "./brandParse";

export type PageProduct = {
  title: string; brand: string; price: number | null; was: number | null; currency: string;
  images: string[]; description: string; rating: number | null; reviews: number | null;
  url: string; site: string; source: "shopify" | "jsonld" | "og" | "page";
  quotes?: { name: string; text: string }[]; // real reviews printed in the page's own product data, word for word
};

const clean = (s: unknown) => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const num = (v: unknown) => { const n = Number(String(v ?? "").replace(/[^\d.]/g, "")); return isFinite(n) && n > 0 ? n : null; };
const https = (s: string) => (s.startsWith("//") ? "https:" + s : s);
const uniq = (a: string[]) => [...new Set(a.filter(Boolean))];

// The handle in /products/<handle> (Shopify, and many other stores use the same path)
export function shopifyHandle(u: URL): string | null {
  const m = u.pathname.match(/\/products\/([^/?#]+)/i);
  return m ? decodeURIComponent(m[1]) : null;
}

type ShopJs = { title?: string; vendor?: string; description?: string; price?: number; compare_at_price?: number | null; images?: string[]; featured_image?: string; variants?: { id: number; price: number; compare_at_price: number | null; featured_image?: { src: string } | null }[] };
// /products/<handle>.js : prices are in paise
export function fromShopifyJs(j: ShopJs | null, u: URL): PageProduct | null {
  if (!j || !j.title) return null;
  const vid = Number(u.searchParams.get("variant")) || 0;
  const v = (j.variants || []).find((x) => x.id === vid) || (j.variants || [])[0];
  const price = v ? v.price / 100 : j.price ? j.price / 100 : null;
  const wasRaw = v ? v.compare_at_price : j.compare_at_price;
  const was = wasRaw ? wasRaw / 100 : null;
  const imgs = uniq([v?.featured_image?.src || "", ...(j.images || []), j.featured_image || ""].map(https));
  return { title: clean(j.title), brand: clean(j.vendor), price, was: was && price && was > price ? was : null, currency: "INR", images: imgs.slice(0, 12), description: clean(j.description).slice(0, 400), rating: null, reviews: null, url: u.toString(), site: u.hostname.replace(/^www\./, ""), source: "shopify" };
}

type ShopJson = { product?: { title?: string; vendor?: string; body_html?: string; images?: { src: string }[]; variants?: { id: number; price: string; compare_at_price: string | null }[] } };
// /products/<handle>.json : prices are rupee strings
export function fromShopifyJson(j: ShopJson | null, u: URL): PageProduct | null {
  const p = j?.product;
  if (!p || !p.title) return null;
  const vid = Number(u.searchParams.get("variant")) || 0;
  const v = (p.variants || []).find((x) => x.id === vid) || (p.variants || [])[0];
  const price = num(v?.price), was = num(v?.compare_at_price);
  return { title: clean(p.title), brand: clean(p.vendor), price, was: was && price && was > price ? was : null, currency: "INR", images: uniq((p.images || []).map((i) => https(i.src))).slice(0, 12), description: clean(p.body_html).slice(0, 400), rating: null, reviews: null, url: u.toString(), site: u.hostname.replace(/^www\./, ""), source: "shopify" };
}

// Finds the first schema.org Product in any JSON-LD block (handles @graph and arrays)
type Obj = Record<string, unknown>;
function findProduct(x: unknown, depth = 0): Obj | null {
  if (!x || typeof x !== "object" || depth > 8) return null;
  if (Array.isArray(x)) { for (const i of x) { const f = findProduct(i, depth + 1); if (f) return f; } return null; }
  const o = x as Obj, t = o["@type"];
  if (t === "Product" || (Array.isArray(t) && t.includes("Product")) || t === "ProductGroup") return o;
  for (const k of ["@graph", "mainEntity", "itemListElement", "item"]) { const f = findProduct(o[k], depth + 1); if (f) return f; }
  return null;
}
const imgList = (v: unknown): string[] => {
  if (!v) return [];
  if (typeof v === "string") return [v];
  if (Array.isArray(v)) return v.flatMap(imgList);
  if (typeof v === "object") return imgList((v as Obj).url || (v as Obj).contentUrl);
  return [];
};

export function fromHtml(html: string, u: URL): PageProduct | null {
  const base = u.toString(), site = u.hostname.replace(/^www\./, "");
  let p: Obj | null = null;
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { p = findProduct(JSON.parse(m[1].trim())); } catch { /* broken JSON-LD on some sites */ }
    if (p) break;
  }
  const ogImgs = [...html.matchAll(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]*>/gi)].map((m) => (m[0].match(/content=["']([^"']+)["']/i) || [])[1] || "");
  if (p) {
    const variant = Array.isArray(p.hasVariant) ? (p.hasVariant as Obj[])[0] : null;
    const offersRaw = p.offers || variant?.offers;
    const offers = (Array.isArray(offersRaw) ? offersRaw[0] : offersRaw) as Obj | undefined;
    const price = num(offers?.price ?? offers?.lowPrice ?? (offers?.priceSpecification as Obj | undefined)?.price);
    const listPrice = num(((Array.isArray(offers?.priceSpecification) ? offers?.priceSpecification : []) as Obj[]).find((s) => /ListPrice|StrikethroughPrice/i.test(String(s.priceType || "")))?.price ?? offers?.highPrice);
    const rating = (p.aggregateRating || {}) as Obj;
    const brand = typeof p.brand === "string" ? p.brand : (p.brand as Obj | undefined)?.name;
    const images = uniq([...imgList(p.image), ...imgList(variant?.image), ...ogImgs].map((s) => absolute(https(s), base)));
    // real reviews in the page's product data (schema.org Review), quoted as written, with the reviewer's name
    const quotes = (Array.isArray(p.review) ? p.review : p.review ? [p.review] : []).map((x) => {
      const o = x as Obj, a = o.author as Obj | string | undefined;
      return { name: clean(typeof a === "string" ? a : a?.name).slice(0, 40), text: clean(o.reviewBody ?? o.description).slice(0, 220) };
    }).filter((q) => q.text.length > 8).slice(0, 6);
    if (clean(p.name) && images.length) {
      return { quotes, title: clean(p.name), brand: clean(brand), price, was: listPrice && price && listPrice > price ? listPrice : null, currency: String(offers?.priceCurrency || "INR"), images: images.slice(0, 12), description: clean(p.description).slice(0, 400), rating: num(rating.ratingValue), reviews: num(rating.reviewCount ?? rating.ratingCount), url: base, site, source: "jsonld" };
    }
  }
  const title = meta(html, "og:title") || clean((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]);
  const imgs = uniq(ogImgs.map((s) => absolute(https(s), base)));
  if (!title || !imgs.length) return fromPage(html, u);
  const price = num(meta(html, "product:price:amount") || meta(html, "og:price:amount"));
  return { title: clean(title).split(/\s[|–—]\s/)[0], brand: meta(html, "og:site_name"), price, was: null, currency: meta(html, "product:price:currency") || "INR", images: imgs.slice(0, 12), description: meta(html, "og:description") || meta(html, "description"), rating: null, reviews: null, url: base, site, source: "og" };
}

// Custom-built stores (PHP, WordPress without WooCommerce data, etc.) often have no product data and no share
// tags at all. Read the page like a person would: the heading that matches the link, the prices printed next
// to it, and the photos above "similar products".
const SLUG_STOP = new Set(["product", "products", "p", "shop", "buy", "item", "the", "and", "with", "for", "of", "in", "html", "php"]);
function fromPage(raw: string, u: URL): PageProduct | null {
  const html = raw.replace(/<!--[\s\S]*?-->/g, ""); // some stores leave old markup (and code) in comments
  const base = u.toString(), site = u.hostname.replace(/^www\./, "");
  const words = decodeURIComponent(u.pathname).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !SLUG_STOP.has(w));
  const match = (t: string) => { const x = t.toLowerCase().replace(/[^a-z0-9]+/g, ""); return words.filter((w) => x.includes(w)).length; };
  // the heading: the h1 (or h2) that shares the most words with the link
  const heads = [...html.matchAll(/<h([12])[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ text: clean(m[2]), at: m.index || 0 })).filter((h) => h.text.length > 3 && h.text.length < 160);
  const best = heads.map((h) => ({ ...h, score: match(h.text) })).sort((a, b) => b.score - a.score)[0];
  const pageTitle = clean((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]).split(/\s[|–—]\s/)[0];
  const title = best && (best.score >= 2 || !words.length) ? best.text : match(pageTitle) >= 2 ? pageTitle : best?.text || "";
  if (!title) return null;
  // only look at the part of the page about this product: from a bit before the heading to "similar products"
  const from = Math.max(0, (best?.at || 0) - 30000);
  const endRel = html.slice(best?.at || 0).search(/similar products|related products|you may also like|customers also (bought|viewed)|recently viewed|frequently bought/i);
  const part = html.slice(from, endRel > 0 ? (best?.at || 0) + endRel : undefined);
  // prices: "Offer/Sale/Special price" and "MRP/Regular/Old price", by class name or by the words next to them
  const priceBy = (re: RegExp) => { const m = part.match(re); return m ? num(m[1]) : null; };
  const sale = priceBy(/class=["'][^"']*(?:new|sale|offer|special|selling|final|current)[-_ ]?price[^"']*["'][^>]*>[^0-9₹]*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)/i)
    ?? priceBy(/(?:offer|sale|special|deal)\s*price\s*:?\s*(?:<[^>]+>\s*)*(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)/i);
  const mrp = priceBy(/class=["'][^"']*(?:old|regular|compare|mrp|was|original|strike)[-_ ]?price[^"']*["'][^>]*>[^0-9₹]*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d+)?)/i)
    ?? priceBy(/MRP\s*:?\s*(?:<[^>]+>\s*)*(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)/i);
  const price = sale ?? mrp ?? priceBy(/(?:₹|Rs\.?)\s*([\d,]{3,}(?:\.\d+)?)/);
  // photos: real images in that part, product-looking ones first, never logos, loaders, icons or tracking pixels
  const srcs = [...part.matchAll(/<img\b[^>]*>/gi)].flatMap((m) => {
    const tag = m[0];
    const set = (tag.match(/\s(?:data-)?srcset=["']([^"']+)["']/i) || [])[1];
    const big = set ? set.split(",").map((x) => x.trim().split(/\s+/)[0]).pop() || "" : "";
    return [big, ...["data-zoom-image", "data-large", "data-src", "data-lazy", "src"].map((a) => (tag.match(new RegExp(`\\s${a}=["']([^"']+)["']`, "i")) || [])[1] || "")].filter(Boolean).slice(0, 1);
  }).concat([...part.matchAll(/(?:data-(?:zoom-)?image|data-large|data-full|href)=["']([^"']+\.(?:jpe?g|png|webp)(?:\?[^"']*)?)["']/gi)].map((m) => m[1])) // galleries keep the big photos in data attributes
    .map((s) => absolute(https(s), base)).filter((s) => /^https:\/\//.test(s) && !/\.(svg|gif)(\?|$)|logo|icon|loader|spinner|placeholder|placehold\.|sprite|badge|payment|facebook\.com\/tr|pixel|avatar|flag|star|rating|banner/i.test(s));
  const score = (s: string) => match(s.split("/").pop() || "") * 2 + (/product/i.test(s) ? 1 : 0) - (/nutrition|size[-_]?chart|review|infographic/i.test(s) ? 20 : 0);
  // a photo named after a different flavour / size of the same product (some but not all the link's words) is another variant
  const named = (s: string) => match(s.split("/").pop() || "");
  const top = Math.max(0, ...srcs.map(named));
  const images = uniq(srcs).filter((s) => named(s) === 0 || named(s) >= top - 1 || top < 3).map((s, i) => ({ s, k: score(s) * 100 - i })).sort((a, b) => b.k - a.k).map((x) => x.s);
  if (!images.length) return null;
  const desc = clean((part.match(/class=["'][^"']*(?:product[-_]?)?(?:description|desc|short-description|details)[^"']*["'][^>]*>([\s\S]{20,1500}?)<\/(?:div|p|section)>/i) || [])[1]).slice(0, 400);
  return { title, brand: meta(html, "og:site_name") || pageTitle || site.split(".")[0], price, was: mrp && price && mrp > price ? mrp : null, currency: "INR", images: images.slice(0, 12), description: desc || meta(html, "description"), rating: null, reviews: null, url: base, site, source: "page" };
}

// Marketplaces block automated readers; say so plainly instead of failing slowly
export const BLOCKED = /(^|\.)(amazon\.(in|com)|flipkart\.com|myntra\.com|meesho\.com|ajio\.com|nykaa\.com)$/i;
