// GET /api/tools/product?url=… → the same product reader as /api/product, open to visitors who haven't signed in
// (the mood board promises "no sign-up"). Limited per network so it can't be used to scrape other sites.
import { NextResponse, type NextRequest } from "next/server";
import { GET as read } from "../../product/route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hits = new Map<string, number[]>();

export async function GET(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  const now = Date.now(), l = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  if (l.length >= 15) return NextResponse.json({ error: "That's a lot of links in one hour. Upload the product photo instead." }, { status: 429 });
  l.push(now); hits.set(ip, l); if (hits.size > 5000) hits.clear();
  const r = await read(req);
  r.headers.delete("Cache-Control"); // the limit only works if every request reaches it
  return r;
}
