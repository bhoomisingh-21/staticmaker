// Turns a website's HTML + CSS into a brand kit: name, colours, fonts, logo, tone.
// Pure functions (no network) so they're easy to test.

export type Product = { title: string; handle: string; image: string; price: number | null; was: number | null; url: string };
export type BrandKit = {
  site: string; name: string; description: string; logo: string; logos?: string[]; colors: string[]; fonts: string[]; fontFiles?: { family: string; url: string; weight: string }[];
  googleFonts: string[]; tone: string[]; voiceLine: string; hinglish: boolean; products: Product[]; shopify: boolean; read: boolean;
};

const decode = (t: string) => t.replace(/&amp;/g, "&").replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n))).replace(/\s+/g, " ").trim();

export function meta(html: string, key: string): string {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, "i");
  const tag = (html.match(re) || [])[0];
  return tag ? decode((tag.match(/content=["']([^"']*)["']/i) || [])[1] || "") : "";
}

export function absolute(href: string, base: string): string {
  try { return new URL(href, base).toString(); } catch { return ""; }
}

// ── colours ──
const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("").toUpperCase();
function parseColor(c: string): string | null {
  c = c.trim().toLowerCase();
  let m = c.match(/^#([0-9a-f]{3})$/); if (m) return ("#" + m[1].split("").map((x) => x + x).join("")).toUpperCase();
  m = c.match(/^#([0-9a-f]{6})$/); if (m) return ("#" + m[1]).toUpperCase();
  m = c.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/); if (m) return toHex(+m[1], +m[2], +m[3]);
  return null;
}
function hsl(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}
export function brandColors(css: string, themeColor: string): string[] {
  const count = new Map<string, number>();
  for (const m of css.matchAll(/(?:color|background(?:-color)?|fill|border(?:-color)?|--[\w-]+)\s*:\s*(#[0-9a-f]{3,6}\b|rgba?\([^)]+\))/gi)) {
    const hex = parseColor(m[1]); if (!hex) continue;
    count.set(hex, (count.get(hex) || 0) + 1);
  }
  const t = parseColor(themeColor || ""); if (t) count.set(t, (count.get(t) || 0) + 50);
  const ranked = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([h]) => h);
  // Keep colourful ones first (skip near-white, near-black, greys), then one dark and one light
  const colourful = ranked.filter((h) => { const x = hsl(h); return x.s > 0.25 && x.l > 0.12 && x.l < 0.9; });
  const picked: string[] = [];
  for (const h of colourful) { if (picked.every((p) => Math.abs(hsl(p).h - hsl(h).h) > 18 || Math.abs(hsl(p).l - hsl(h).l) > 0.25)) picked.push(h); if (picked.length === 3) break; }
  const dark = ranked.find((h) => hsl(h).l < 0.2) || "#17110D";
  const light = ranked.find((h) => hsl(h).l > 0.92) || "#FFF7EC";
  return [...picked, dark, light].slice(0, 5);
}
export const isLight = (hex: string) => hsl(hex).l > 0.6;

// ── fonts ──
const GENERIC = /^(inherit|initial|serif|sans-serif|monospace|cursive|system-ui|-apple-system|blinkmacsystemfont|segoe ui|roboto|helvetica|helvetica neue|arial|ui-sans-serif|ui-serif|apple color emoji|segoe ui emoji|var\(.*)$/i;
export function brandFonts(html: string, css: string): { fonts: string[]; google: string[] } {
  const google = new Set<string>();
  for (const m of html.matchAll(/fonts\.googleapis\.com\/css2?\?([^"'>\s]+)/gi)) {
    for (const f of decodeURIComponent(m[1]).matchAll(/family=([^:&]+)/g)) google.add(f[1].replace(/\+/g, " ").trim());
  }
  const count = new Map<string, number>();
  for (const m of css.matchAll(/font-family\s*:\s*([^;}]+)/gi)) {
    const first = m[1].split(",")[0].replace(/["']/g, "").trim();
    if (!first || GENERIC.test(first) || /^ui-/i.test(first)) continue;
    count.set(first, (count.get(first) || 0) + 1);
  }
  // Shopify themes name their heading font in a CSS variable: that one first, it's the brand's look
  const head = (css.match(/--font-heading-family\s*:\s*["']?([^,;"'}]+)/i) || [])[1]?.trim();
  const ranked = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([f]) => f);
  const fonts = [...new Set([...(head && !GENERIC.test(head) ? [head] : []), ...google, ...ranked])].slice(0, 3);
  return { fonts, google: [...google].slice(0, 3) };
}
// Where each self-hosted brand font lives (@font-face), so the ad can load the exact font, not a look-alike
export function brandFontFiles(css: string, origin: string): { family: string; url: string; weight: string }[] {
  const out: { family: string; url: string; weight: string }[] = [];
  for (const m of css.matchAll(/@font-face\s*{([^}]+)}/gi)) {
    const fam = (m[1].match(/font-family\s*:\s*["']?([^;"']+)/i) || [])[1]?.trim();
    const src = (m[1].match(/url\(\s*["']?([^"')]+\.woff2?[^"')]*)["']?\s*\)/i) || [])[1];
    if (!fam || !src || GENERIC.test(fam) || /^ui-/i.test(fam) || /font-style\s*:\s*italic/i.test(m[1])) continue;
    const url = src.startsWith("//") ? "https:" + src : src.startsWith("http") ? src : new URL(src, origin).href;
    out.push({ family: fam, url, weight: ((m[1].match(/font-weight\s*:\s*(\d+)/i) || [])[1] || "400") });
    if (out.length >= 12) break;
  }
  return out;
}

// ── logo ──
// Every logo-looking image on the page, best first. The header's logo (itemprop="logo", inside the logo link,
// alt = the brand's name) beats anything else called "logo" (partner logos, "logo ideas" banners lower down).
export function brandLogos(html: string, base: string, name = ""): string[] {
  const head = html.search(/<\/header>/i), main = html.search(/<main\b/i);
  const headEnd = head > 0 ? head : main > 0 ? main : Math.min(html.length, 60000);
  const nm = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const big = (u: string) => u.replace(/([?&])width=\d+/, "$1width=600").replace(/_(\d{2,3})x(\d{2,3})?(\.\w+)(\?|$)/, "_600x$3$4");
  const found = new Map<string, number>();
  const add = (u: string, sc: number) => { if (!u || /^data:image\/(gif|png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB)/.test(u)) return; const k = u.startsWith("data:") ? u : absolute(u.startsWith("//") ? "https:" + u : u, base); if (k) found.set(k, Math.max(found.get(k) || -1e9, sc)); };
  // logo blocks: <… class="…logo…">  … the first <img> or <svg> inside
  const blocks: [number, number][] = [];
  for (const m of html.matchAll(/<(a|div|h1|span|figure|picture)\b[^>]*(?:class|id)=["'][^"']*logo[^"']*["'][^>]*>/gi)) blocks.push([m.index!, m.index! + 2500]);
  const inBlock = (i: number) => blocks.some(([a, b]) => i >= a && i <= b);
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0], i = m.index!;
    const src = ((tag.match(/\s(?:data-)?src=["']([^"']+)["']/i) || [])[1] || (tag.match(/srcset=["']([^"' ,]+)/i) || [])[1] || "").replace(/&amp;/g, "&");
    if (!src) continue;
    const alt = ((tag.match(/alt=["']([^"']*)["']/i) || [])[1] || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    let sc = 0;
    if (/itemprop=["']logo/i.test(tag)) sc += 100;
    if (inBlock(i)) sc += 70;
    if (nm && alt && (alt === nm || alt === nm + "logo" || alt.startsWith(nm))) sc += 50;
    if (/logo/i.test(tag)) sc += 30;
    if (i < headEnd) sc += 25;
    if (/loading=["']lazy/i.test(tag)) sc -= 15;
    if (/idea|partner|payment|client|press|featured|as-seen|award|footer|badge|icon-|social/i.test(tag)) sc -= 60;
    if (sc >= 50) add(big(src), sc);
  }
  // a logo drawn in code (inline SVG inside the logo block, near the top)
  for (const m of html.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)) {
    const i = m.index!; if (!inBlock(i) || i > headEnd + 2000) continue;
    let svg = m[0]; if (svg.length > 40000 || svg.length < 200 || /aria-hidden=["']true|class=["'][^"']*icon/i.test(svg.slice(0, 300))) continue; // icons (cart, menu) aren't the logo
    if (!/xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    svg = svg.replace(/currentColor/g, "#111111");
    add("data:image/svg+xml;base64," + Buffer.from(svg).toString("base64"), 90);
  }
  // last resort: the app icon (small, usually just the mark)
  const apple = (html.match(/<link[^>]+rel=["']apple-touch-icon[^>]*>/i) || [])[0];
  const icon = apple || (html.match(/<link[^>]+rel=["'](?:shortcut )?icon["'][^>]*>/i) || [])[0];
  const href = icon && (icon.match(/href=["']([^"']+)["']/i) || [])[1];
  if (href) add(big(href.replace(/&amp;/g, "&")), 1);
  return [...found.entries()].sort((a, b) => b[1] - a[1]).map(([u]) => u).slice(0, 4);
}
export function brandLogo(html: string, base: string, name = ""): string { return brandLogos(html, base, name)[0] || ""; }

// ── tone (no AI): a few honest words from how the site actually writes ──
const HINGLISH = /\b(hai|hain|aur|nahi|nahin|yaar|kar|karo|ke|ka|ki|mein|bhi|ab|apna|apni|apne|sab|sabse|kyunki|bas|chalo|dekho|accha|ekdum|bilkul)\b/gi;
export function brandTone(text: string, description: string): { tone: string[]; hinglish: boolean; line: string } {
  const t = (text + " " + description).slice(0, 6000);
  const words = t.split(/\s+/).length || 1;
  const hi = (t.match(HINGLISH) || []).length;
  const hinglish = hi / words > 0.015 || /[\u0900-\u097F]/.test(t);
  const tone: string[] = [];
  const has = (re: RegExp) => re.test(t);
  if (hinglish) tone.push("desi");
  if (has(/\b(luxury|premium|crafted|exquisite|finest|luxurious|elegant)\b/i)) tone.push("premium");
  if (has(/\b(natural|clean|organic|ayurved|plant|gentle|toxin|chemical-free)\b/i)) tone.push("clean & natural");
  if (has(/\b(science|clinically|derma|formulated|research|proven|lab)\b/i)) tone.push("science-backed");
  if (((t.match(/!/g) || []).length / words > 0.01) || has(/\b(fun|crazy|vibe|yay|lit|obsessed|bestie)\b/i)) tone.push("playful");
  if (has(/\b(bold|power|strong|beast|unstoppable|grind)\b/i)) tone.push("bold");
  if (has(/\b(care|love|family|comfort|cosy|cozy|soft)\b/i)) tone.push("warm");
  if (!tone.length) tone.push("friendly", "clear");
  const line = (description || "").split(/(?<=[.!?])\s/)[0].slice(0, 140);
  return { tone: tone.slice(0, 3), hinglish, line };
}

export function visibleText(html: string): string {
  return decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ").replace(/<[^>]+>/g, " ")).slice(0, 8000);
}

export function siteName(html: string, host: string): string {
  const og = meta(html, "og:site_name");
  if (og) return og;
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  const part = title.split(/\s[|–—-]\s|\s*\|\s*/).map((x) => x.trim()).filter(Boolean);
  const hostWord = host.replace(/^www\./, "").split(".")[0];
  return part.find((p) => p.toLowerCase().replace(/\s/g, "").includes(hostWord.toLowerCase())) || part[part.length - 1] || hostWord;
}

// "Wide-Leg Sweatpants – Grey | Bonkers" → "Wide-Leg Sweatpants – Grey"; shortened for ads
export function shortProduct(title: string): string {
  const t = decode(title).split(/\s\|\s/)[0].trim();
  const words = t.split(" ");
  return words.length > 5 ? words.slice(0, 5).join(" ") : t;
}

type ShopifyProduct = { title: string; handle: string; images?: { src: string }[]; variants?: { price: string; compare_at_price: string | null }[] };
export function shopifyProducts(json: { products?: ShopifyProduct[] } | null, origin: string, bestHandles: string[]): Product[] {
  const list = (json && json.products) || [];
  const rank = (h: string) => { const i = bestHandles.indexOf(h); return i < 0 ? 999 : i; };
  return list.filter((p) => p.images && p.images[0]).sort((a, b) => rank(a.handle) - rank(b.handle)).slice(0, 12).map((p) => {
    const v = (p.variants || [])[0];
    const price = v ? Number(v.price) : null, was = v && v.compare_at_price ? Number(v.compare_at_price) : null;
    return { title: decode(p.title), handle: p.handle, image: p.images![0].src.startsWith("//") ? "https:" + p.images![0].src : p.images![0].src, price: price && !isNaN(price) ? price : null, was: was && price && was > price ? was : null, url: `${origin}/products/${p.handle}` };
  });
}
