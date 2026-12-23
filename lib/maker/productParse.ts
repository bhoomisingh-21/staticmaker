// Reads ONE product from a product-page address: title, price, MRP and every product photo.
// Order of trust: Shopify's own product JSON → schema.org Product data (JSON-LD) → Open Graph tags.
// Pure parsing lives here; app/api/product/route.ts does the fetching.
import { absolute, meta } from "./brandParse";

export type PageProduct = {
  title: string; brand: string; price: number | null; was: number | null; currency: string;
  images: string[]; description: string; rating: number | null; reviews: number | null;
  url: string; site: string; source: "shopify" | "jsonld" | "og";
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
    if (clean(p.name) && images.length) {
      return { title: clean(p.name), brand: clean(brand), price, was: listPrice && price && listPrice > price ? listPrice : null, currency: String(offers?.priceCurrency || "INR"), images: images.slice(0, 12), description: clean(p.description).slice(0, 400), rating: num(rating.ratingValue), reviews: num(rating.reviewCount ?? rating.ratingCount), url: base, site, source: "jsonld" };
    }
  }
  const title = meta(html, "og:title") || clean((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]);
  const imgs = uniq(ogImgs.map((s) => absolute(https(s), base)));
  if (!title || !imgs.length) return null;
  const price = num(meta(html, "product:price:amount") || meta(html, "og:price:amount"));
  return { title: clean(title).split(/\s[|–—]\s/)[0], brand: meta(html, "og:site_name"), price, was: null, currency: meta(html, "product:price:currency") || "INR", images: imgs.slice(0, 12), description: meta(html, "og:description") || meta(html, "description"), rating: null, reviews: null, url: base, site, source: "og" };
}

// Marketplaces block automated readers; say so plainly instead of failing slowly
export const BLOCKED = /(^|\.)(amazon\.(in|com)|flipkart\.com|myntra\.com|meesho\.com|ajio\.com|nykaa\.com)$/i;
