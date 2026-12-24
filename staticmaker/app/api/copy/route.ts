// POST /api/copy → ad copy for 3 angles, in the brand's tone, via Gemini (free key is fine).
// Returns 501 when no key is set; the page then uses its built-in rule-based copy.
import { NextResponse } from "next/server";
import { geminiJson, hasGemini } from "@/lib/ai/text";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!hasGemini()) return NextResponse.json({ fallback: true }); // page uses its built-in copy
  const b = await req.json().catch(() => ({}));
  const lang = b.lang === "hi" ? "Hindi (Devanagari)" : b.lang === "hl" ? "Hinglish (Hindi in Roman letters mixed with English)" : "English";
  const prompt = `You write static Meta ads for Indian D2C brands. Write copy for 3 static ads for ONE product.
Brand: ${b.brand?.name} · tone: ${(b.brand?.tone || []).join(", ")} · how they write: "${b.brand?.voiceLine || ""}"
Product: ${b.product?.name}${b.product?.price ? " · price ₹" + b.product.price : ""}${b.product?.was ? " (was ₹" + b.product.was + ")" : ""} · about it: ${b.product?.about || "-"}
Offer: ${b.offer || "none"} · true trust points they confirmed: ${(b.trust || []).join(", ") || "none"}
Winning ad we're remixing (structure and angle only, never copy its words): headline "${b.ref?.headline || "-"}", angle "${b.ref?.angle || "-"}", hook "${b.ref?.hook || "-"}"
Vibe: ${b.vibe} (safe = proven and clean, spicy = bolder, wild = break patterns). Language: ${lang}.
The 3 ads: "remix" (same angle and structure as the winning ad, for this product), "offer" (offer-led), "trust" (reassurance: use ONLY the trust points listed; if none, use the product's own benefit).
Rules: headline max 6 words, sub max 10 words, badge max 3 words (the offer, or empty), cta 2-3 words, primary text 1-2 short lines for the Meta caption. Never invent numbers, reviews, ratings, awards, medical or "guaranteed" claims.`;
  const s = { type: "STRING" };
  const ad = { type: "OBJECT", properties: { headline: s, sub: s, badge: s, cta: s, primary: s, why: s }, required: ["headline", "sub", "badge", "cta", "primary", "why"] };
  const out = await geminiJson<{ remix: unknown; offer: unknown; trust: unknown }>(prompt, { type: "OBJECT", properties: { remix: ad, offer: ad, trust: ad }, required: ["remix", "offer", "trust"] }).catch(() => null);
  if (!out) return NextResponse.json({ error: "copy failed" }, { status: 502 });
  return NextResponse.json(out);
}
