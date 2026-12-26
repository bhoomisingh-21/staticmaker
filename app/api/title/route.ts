// A short name for a chat, like ChatGPT does: free AI (OpenAI's free daily tokens, then Gemini). Never paid.
import { NextResponse } from "next/server";
import { geminiJsonStrict, hasGemini } from "@/lib/ai/text";
import { guard } from "@/lib/maker/serverInputs";

export async function POST(req: Request) {
  const no = guard(req, 0); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const text = String(b.text || "").slice(0, 400), product = String(b.product || "").slice(0, 80);
  if (!hasGemini() || !text) return NextResponse.json({ title: "" });
  try {
    const j = await geminiJsonStrict<{ title: string }>(
      `Name this chat in a marketing tool, like ChatGPT names chats: 2 to 5 words, Title Case, no quotes, no emoji, no full stop. Name the product and what they're making (e.g. "Solitaire Necklace Model Shot", "Otter Plush Christmas Ad", "Lip Balm Listing Images").\nProduct: ${product || "unknown"}\nTheir first message: ${text}`,
      { type: "OBJECT", properties: { title: { type: "STRING" } }, required: ["title"] }, 0.3);
    const t = String(j?.title || "").replace(/["“”.]/g, "").trim().slice(0, 48);
    return NextResponse.json({ title: t });
  } catch { return NextResponse.json({ title: "" }); }
}
