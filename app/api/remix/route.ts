// POST /api/remix → "Remix this template": FLUX.2 klein on Cloudflare redraws the template's own picture with the
// user's real product and no words (about ₹0.17, free daily allowance first). The page then draws the exact
// words, labels and logo on top in code and keeps them off the product (lib/client/clearSpace.ts).
//   body: { tpl: "w30", size: "4:5", base: data URL of the template's picture or its empty background,
//           ref: data URL of the product photo (≤512 px), product: its name }
// When today's free Cloudflare pictures are used up it answers 429 with code "quota" and a plain message.
import { NextResponse } from "next/server";
import { guard } from "@/lib/maker/serverInputs";
import { SPECS } from "@/lib/statics/specs";
import { canRemix, fluxPromptFor, remixKind, remixUsesPlate, USD_INR } from "@/lib/statics/remix";
import { labRemix } from "@/lib/ai/remixLab";
import type { Aspect, InImage } from "@/lib/ai/imageEngines";

export const runtime = "nodejs";
export const maxDuration = 60;
const dataImg = (x: unknown, max: number): InImage | null => {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(x || ""));
  return m && m[2].length < max ? { mime: m[1], b64: m[2] } : null;
};

export async function GET() {
  return NextResponse.json({ on: !!(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN) });
}

export async function POST(req: Request) {
  const g = guard(req, 1); if (g) return NextResponse.json({ error: g }, { status: 429 });
  if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN) return NextResponse.json({ error: "The premium remix isn't set up on this site." }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const sp = SPECS.find((s) => s.id === String(b.tpl || ""));
  if (!sp || !canRemix(sp)) return NextResponse.json({ error: "This layout can't be remixed." }, { status: 400 });
  const size = (["1:1", "4:5", "9:16"].includes(b.size) ? b.size : sp.size) as Aspect;
  // Like the test page (/lab/remix): photo-led layouts and layouts with a clean plate start from the template's own
  // picture on this site, so FLUX composes the product the way the template's product is; the rest from the page's base
  let own: InImage | null = null;
  const kind = remixKind(sp);
  if (kind === "photo" || (kind === "spot" && remixUsesPlate(sp))) {
    const tr = await fetch(new URL(remixUsesPlate(sp) ? `/statics/plate/${sp.id}.webp` : `/statics/full/${sp.id}.webp`, req.url)).catch(() => null);
    if (tr && tr.ok) own = { mime: "image/webp", b64: Buffer.from(await tr.arrayBuffer()).toString("base64") };
  }
  const base = own || dataImg(b.base, 3_000_000), ref = dataImg(b.ref, 2_000_000), orig = remixKind(sp) === "inpic" ? dataImg(b.orig, 3_000_000) : null;
  if (!base || !ref) return NextResponse.json({ error: "Missing the template picture or the product photo." }, { status: 400 });
  const t0 = Date.now();
  try {
    const out = await labRemix("flux", fluxPromptFor(sp, String(b.product || "the product").slice(0, 120)), [base, ref, ...(orig ? [orig] : [])], size);
    return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, inr: out.usd * USD_INR, secs: Math.round((Date.now() - t0) / 1000) });
  } catch (e) {
    const msg = String((e as Error).message || e);
    if (/4006|neuron|allocation|quota|limit/i.test(msg)) return NextResponse.json({ code: "quota", error: "Today's free premium pictures are used up. They come back at 5:30 am India time. Until then you get the free version of this layout." }, { status: 429 });
    return NextResponse.json({ error: msg.slice(0, 240) }, { status: 502 });
  }
}
