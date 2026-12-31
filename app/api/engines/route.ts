// GET /api/engines → which image engines are available, their labels, and whether the server can write copy
import { NextResponse } from "next/server";
import { hasCopywriter } from "@/lib/ai/text";
import { defaultEngine, engines, ENGINE_LABEL, FREE_ENGINES } from "@/lib/ai/imageEngines";

export const dynamic = "force-dynamic";
export async function GET() {
  const list = [...engines(), ...FREE_ENGINES];
  return NextResponse.json({
    engines: list,
    labels: { ...Object.fromEntries(list.map((e) => [e, ENGINE_LABEL[e] || e])), "free-photo": "Free · AI photo + crisp text (Cloudflare)" },
    default: defaultEngine(),
    concepts: !!process.env.GEMINI_API_KEY, // used by /studio
    copy: hasCopywriter(), // Cloudflare Workers AI text or Gemini
    // engines that can draw a whole ad with its words (FLUX klein can't spell reliably)
    // "free-photo" = free Cloudflare photo + crisp code-drawn words (perfect spelling)
    // product photos: your keys first (best), then free Nano Banana / GPT Image (Puter), then free FLUX
    // product photos and scenes: FLUX klein on Cloudflare first (about ₹0.17, truest to the product in tests),
    // then your paid keys (GPT Image about ₹4), then the free Puter test engines
    photo: [...(engines().includes("cloudflare") ? ["cloudflare"] : []), ...engines().filter((e) => e !== "cloudflare"), ...FREE_ENGINES],
    remix: engines().includes("cloudflare"), // "Remix this template" (premium look) in Make
    design: [...engines().filter((e) => e !== "cloudflare"), ...(engines().includes("cloudflare") ? ["free-photo"] : []), ...FREE_ENGINES],
  });
}
