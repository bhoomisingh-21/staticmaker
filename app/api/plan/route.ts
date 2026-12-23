// POST /api/plan → reads a free-text request ("make it Christmassy, square, quirky headlines")
// and says what to change: template, size, language, colours, copy brief, photo scene.
import { NextResponse } from "next/server";
import { geminiJsonStrict, hasGemini } from "@/lib/ai/text";
import { templates } from "@/lib/templates";
import { planPrompt, type Plan } from "@/lib/templates/prompts";
import { guard } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 60;

const S = { type: "STRING" };
const schema = {
  type: "OBJECT",
  properties: {
    reply: S, template: S, size: S, lang: S, brief: S, photo: S,
    colors: { type: "OBJECT", nullable: true, properties: { primary: S, second: S, ink: S, paper: S } },
  },
  required: ["reply", "template", "size", "lang", "brief", "photo"],
};

export async function POST(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  if (!hasGemini()) return NextResponse.json({ error: "no-key" }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const prompt = planPrompt({
    ask: String(b.ask || "").slice(0, 800),
    product: { name: String(b.product?.name || "the product").slice(0, 120), price: Number(b.product?.price) || null, was: Number(b.product?.was) || null, about: String(b.product?.about || "").slice(0, 400) },
    brand: { name: String(b.brand?.name || "").slice(0, 60), primary: String(b.brand?.primary || ""), second: String(b.brand?.second || ""), ink: String(b.brand?.ink || ""), paper: String(b.brand?.paper || "") },
    current: { tplId: String(b.current?.tplId || ""), size: String(b.current?.size || "4:5"), lang: ["en", "hl", "hi"].includes(b.current?.lang) ? b.current.lang : "en", hasAd: !!b.current?.hasAd },
    catalog: templates.map((t) => ({ id: t.id, name: t.name, stage: t.stage, why: t.why, usesPhoto: t.usesPhoto })),
  });
  try { return NextResponse.json({ plan: await geminiJsonStrict<Plan>(prompt, schema, 0.7) }); }
  catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 502 }); }
}
