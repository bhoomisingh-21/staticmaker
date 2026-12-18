// POST /api/scene → an AI background scene (Option B). Off by default.
// Turned on with NEXT_PUBLIC_SCENE_ENGINE=ai + GEMINI_API_KEY (image models need billing on).
// The model only paints an empty background: no text, no product, no logo (those are drawn in code).
import { NextResponse } from "next/server";

export const runtime = "nodejs";
const MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image"; // swappable: models get retired

export async function POST(req: Request) {
  if (process.env.NEXT_PUBLIC_SCENE_ENGINE !== "ai" || !process.env.GEMINI_API_KEY) return NextResponse.json({ error: "AI scenes are off" }, { status: 501 });
  const s = await req.json().catch(() => ({}));
  const prompt = `Empty background scene for a ${s.vibe || "safe"} Instagram product ad for ${String(s.brandName || "a D2C brand").slice(0, 60)}, a ${String(s.productName || "product").slice(0, 60)}. Mood: ${String(s.mood || "clean").slice(0, 80)}. Colour palette: ${(s.colors || []).slice(0, 4).join(", ")}. Leave a clear empty area in the centre for the product and space at the top for a headline. Absolutely no text, letters, numbers, logos, people or products. Photographic, soft light, Indian context where relevant.`;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["IMAGE"] } }),
  });
  if (!r.ok) return NextResponse.json({ error: "Image model failed" }, { status: 502 });
  const j = await r.json();
  const part = (j.candidates?.[0]?.content?.parts || []).find((p: { inlineData?: { data: string; mimeType: string } }) => p.inlineData);
  if (!part) return NextResponse.json({ error: "No image returned" }, { status: 502 });
  return NextResponse.json({ src: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}` });
}
