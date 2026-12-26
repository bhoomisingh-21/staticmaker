// GET /api/scenes/<id> → the example picture for a photo scene. Made by the free Cloudflare engine the first time,
// then kept by Vercel's cache for a year, so it costs nothing after that. Only the app's own scene ids work.
import { sceneById } from "@/lib/photo/scenes";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const sc = sceneById(id);
  const acc = process.env.CLOUDFLARE_ACCOUNT_ID, tok = process.env.CLOUDFLARE_API_TOKEN;
  if (!sc || !acc || !tok) return new Response("not found", { status: 404 });
  const f = new FormData();
  f.set("prompt", `Professional product photography backdrop scene, square, no text, no logos, no brand names: ${sc.thumb}. Photorealistic, high-end commercial photo.`);
  f.set("width", "512"); f.set("height", "512");
  const model = process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-2-klein-4b";
  const r = await fetch(`${process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com"}/client/v4/accounts/${acc}/ai/run/${model}`, { method: "POST", headers: { Authorization: "Bearer " + tok }, body: f }).catch(() => null);
  const j = r ? await r.json().catch(() => null) as { result?: { image?: string }; image?: string } | null : null;
  const b64 = j?.result?.image || j?.image;
  if (!b64) return new Response("busy", { status: 503, headers: { "Cache-Control": "no-store" } });
  const mime = b64.startsWith("iVBOR") ? "image/png" : b64.startsWith("UklGR") ? "image/webp" : "image/jpeg";
  return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": mime, "Cache-Control": "public, max-age=604800, s-maxage=31536000, immutable" } });
}
