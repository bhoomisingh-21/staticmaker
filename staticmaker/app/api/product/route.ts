// GET /api/product?url=https://yourbrand.in/products/xyz → the exact product on that page:
// title, price, MRP and all its photos. Public pages only (see lib/maker/safeFetch.ts).
import { NextResponse } from "next/server";
import { getJson, getText, publicUrl } from "@/lib/maker/safeFetch";
import { BLOCKED, fromHtml, fromShopifyJs, fromShopifyJson, shopifyHandle } from "@/lib/maker/productParse";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("url") || "";
  const u = publicUrl(raw);
  if (!u) return NextResponse.json({ error: "That doesn't look like a product link." }, { status: 400 });
  if (BLOCKED.test(u.hostname)) return NextResponse.json({ error: `${u.hostname.replace(/^www\./, "")} doesn't let other sites read its product pages. Paste the link from your own website, or upload the product photo.` }, { status: 422 });

  // 1) Shopify (most Indian D2C brands): the store's own product data, variant-aware
  const handle = shopifyHandle(u);
  if (handle) {
    const base = `${u.origin}/products/${encodeURIComponent(handle)}`;
    const js = await getJson(base + ".js", 8000);
    const fromJs = fromShopifyJs(js as never, u);
    if (fromJs?.images.length) return ok(fromJs);
    const fromJson = fromShopifyJson((await getJson(base + ".json", 8000)) as never, u);
    if (fromJson?.images.length) return ok(fromJson);
  }

  // 2) Any other store: the page's product data, then its share tags
  const html = await getText(u.toString(), 10000);
  if (!html) return NextResponse.json({ error: "Couldn't open that page. Check the link, or upload the product photo." }, { status: 422 });
  const p = fromHtml(html, u);
  if (!p) return NextResponse.json({ error: "Couldn't find a product on that page. Paste the product's own page (not the home page), or upload the photo." }, { status: 422 });
  return ok(p);
}

const ok = (p: unknown) => NextResponse.json(p, { headers: { "Cache-Control": "s-maxage=600" } });
