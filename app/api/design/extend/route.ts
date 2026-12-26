// POST /api/design/extend { image, aspect } → the ad's background continued out to a new size (1:1 / 4:5 / 9:16).
// Free: Cloudflare FLUX.2 klein only (never OpenAI). The browser sends the ad already placed in the new frame with soft
// placeholder borders; FLUX paints the borders as a natural continuation. The browser then puts the original ad back
// on top, so every word, price and product pixel stays exactly as it was.
import { NextResponse } from "next/server";
import { engines, generate, type Aspect } from "@/lib/ai/imageEngines";
import { guard, resolveImage } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 90;

const PROMPT = `This image is an advertisement placed in the middle of a larger canvas; the soft blurred bands around it are empty space.
Fill those blurred bands so the whole canvas becomes ONE seamless, full-frame image: continue the existing background, scene, surfaces, lighting, colours, textures and depth naturally outward.
Do NOT add any text, letters, numbers, logos, stickers, buttons, people, hands or products in the extended area. Keep the centre exactly as it is.
Photorealistic, same style and quality as the original.`;

export async function POST(req: Request) {
  const no = guard(req, 1); if (no) return NextResponse.json({ error: no }, { status: 429 });
  if (!engines().includes("cloudflare")) return NextResponse.json({ error: "no-cloudflare" }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const im = await resolveImage(b.image);
  if (!im) return NextResponse.json({ error: "No image." }, { status: 400 });
  const aspect: Aspect = ["1:1", "4:5", "9:16"].includes(b.aspect) ? b.aspect : "4:5";
  try {
    const r = await generate("cloudflare", PROMPT, [im], aspect);
    return NextResponse.json({ image: `data:${r.mime};base64,${r.b64}` });
  } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 502 }); }
}
