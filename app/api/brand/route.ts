// GET /api/brand?site=yourbrand.com → a brand kit (colours, fonts, logo, tone, products)
// Reads only the public homepage, up to 2 of its stylesheets, and (for Shopify) the public product list.
import { NextResponse } from "next/server";
import { getText, getJson, publicUrl } from "@/lib/maker/safeFetch";
import { absolute, brandColors, brandFontFiles, brandFonts, brandLogos, brandTone, meta, shopifyProducts, siteName, visibleText, type BrandKit } from "@/lib/maker/brandParse";
import { geminiJson, hasGemini } from "@/lib/ai/text";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const site = new URL(req.url).searchParams.get("site") || "";
  const u = publicUrl(site);
  if (!u) return NextResponse.json({ error: "That doesn't look like a website address." }, { status: 400 });
  const origin = u.origin;
  const html = await getText(origin + (u.pathname === "/" ? "" : u.pathname));
  if (!html) return NextResponse.json({ error: "Couldn't open that website. Check the address, or set your colours by hand." }, { status: 422 });

  // CSS: inline styles + up to 2 linked stylesheets
  const links = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi)].map((m) => (m[0].match(/href=["']([^"']+)["']/i) || [])[1]).filter(Boolean).slice(0, 2).map((h) => absolute(h!.startsWith("//") ? "https:" + h : h!, origin));
  const sheets = await Promise.all(links.map((l) => getText(l, 6000, 600_000)));
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n") + "\n" + html.match(/style=["'][^"']*["']/gi)?.join("\n") + "\n" + sheets.filter(Boolean).join("\n");

  const description = meta(html, "description") || meta(html, "og:description");
  const text = visibleText(html);
  const { fonts, google } = brandFonts(html, css);
  const tone = brandTone(text, description);

  // Shopify: public product list + best-seller order
  const [pj, best] = await Promise.all([
    getJson<{ products?: never[] }>(origin + "/products.json?limit=60", 8000),
    getText(origin + "/collections/all?sort_by=best-selling", 8000, 500_000),
  ]);
  const handles: string[] = [];
  for (const m of (best || "").matchAll(/\/products\/([a-z0-9][a-z0-9\-_%]*)/gi)) { const h = decodeURIComponent(m[1]).toLowerCase(); if (!handles.includes(h)) handles.push(h); }
  const products = shopifyProducts(pj as never, origin, handles);

  const name = siteName(html, u.hostname), logos = brandLogos(html, origin, name);
  const kit: BrandKit = {
    site: u.hostname.replace(/^www\./, ""), name, description, logo: logos[0] || "", logos,
    colors: brandColors(css, meta(html, "theme-color")), fonts, fontFiles: brandFontFiles(css, origin).filter((f) => fonts.includes(f.family)), googleFonts: google, tone: tone.tone, voiceLine: tone.line,
    hinglish: tone.hinglish, products, shopify: !!(pj && (pj as { products?: unknown[] }).products), read: true,
  };

  // Optional: if the server has a Gemini key, ask for a sharper tone read (free tier is fine)
  if (hasGemini()) {
    const ai = await geminiJson<{ tone: string[]; voice: string; audience: string }>(
      `Read this Indian D2C brand's homepage text and describe its tone of voice. Return tone (exactly 3 short words), voice (one sentence in the brand's own style that could go on an ad, no claims or numbers), audience (who it speaks to, under 8 words).\nBrand: ${kit.name}\nDescription: ${description}\nText: ${text.slice(0, 3000)}`,
      { type: "OBJECT", properties: { tone: { type: "ARRAY", items: { type: "STRING" } }, voice: { type: "STRING" }, audience: { type: "STRING" } }, required: ["tone", "voice", "audience"] },
    ).catch(() => null);
    if (ai && ai.tone && ai.tone.length) { kit.tone = ai.tone.slice(0, 3); kit.voiceLine = ai.voice || kit.voiceLine; }
  }
  return NextResponse.json(kit, { headers: { "Cache-Control": "s-maxage=3600" } });
}
