// POST /api/concepts → 3 distinct ad concepts (scene, composition, style, exact copy) for one product.
// Uses Gemini text (works on a free key) and looks at the product photo. Falls back to built-in concepts.
import { NextResponse } from "next/server";
import { geminiJsonParts } from "@/lib/ai/text";
import { conceptBrief, conceptSchema, fallbackConcepts, type Brief, type Concept } from "@/lib/maker/artDirector";
import { ideaById } from "@/lib/maker/templates";
import { guard, resolveImage } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const brief: Brief = {
    brand: { name: String(b.brand?.name || "Your brand").slice(0, 60), colors: (b.brand?.colors || []).slice(0, 6), fonts: (b.brand?.fonts || []).slice(0, 3), tone: (b.brand?.tone || []).slice(0, 5), voiceLine: String(b.brand?.voiceLine || "").slice(0, 200), site: String(b.brand?.site || "").slice(0, 80) },
    product: { name: String(b.product?.name || "the product").slice(0, 120), price: Number(b.product?.price) || null, was: Number(b.product?.was) || null, about: String(b.product?.about || "").slice(0, 300) },
    ref: b.ref ? { headline: String(b.ref.headline || "").slice(0, 160), angle: String(b.ref.angle || "").slice(0, 120), hook: String(b.ref.hook || "").slice(0, 200), format: String(b.ref.format || "").slice(0, 30), offer: String(b.ref.offer || "").slice(0, 60) } : null,
    ideas: (Array.isArray(b.ideas) ? b.ideas : []).map((id: string) => ideaById(id)).filter(Boolean).slice(0, 2) as Brief["ideas"],
    idea: String(b.idea || "").slice(0, 600), offer: String(b.offer || "").slice(0, 60),
    trust: (Array.isArray(b.trust) ? b.trust : []).map(String).slice(0, 6),
    lang: ["en", "hl", "hi"].includes(b.lang) ? b.lang : "en", vibe: ["safe", "spicy", "wild"].includes(b.vibe) ? b.vibe : "spicy",
    count: Math.max(1, Math.min(4, Number(b.count) || 3)),
  };
  const parts: object[] = [{ text: conceptBrief(brief) }];
  const prod = await resolveImage(b.product?.image);
  if (prod) parts.push({ inline_data: { mime_type: prod.mime, data: prod.b64 } });
  const ref = b.ref?.image ? await resolveImage(b.ref.image) : null;
  if (ref) parts.push({ inline_data: { mime_type: ref.mime, data: ref.b64 } });

  const out = await geminiJsonParts<{ concepts: Concept[] }>(parts, conceptSchema).catch(() => null);
  const list = out?.concepts?.filter((c) => c && c.scene && c.copy)?.slice(0, brief.count);
  if (list?.length) return NextResponse.json({ concepts: list, by: "ai" });
  return NextResponse.json({ concepts: fallbackConcepts(brief), by: "built-in" });
}
