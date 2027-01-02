// POST /api/fill → a template's words rewritten for the user's product: Cloudflare Workers AI text, else Gemini.
// With neither key it answers 501 and the editor uses Puter's free chat in the browser instead.
import { NextResponse } from "next/server";
import { copyJsonStrict, hasCopywriter } from "@/lib/ai/text";
import { templateById } from "@/lib/templates";
import { fillPrompt, finishPrompt, keepReviewsReal, unfinishedFields } from "@/lib/templates/prompts";
import { guard } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  if (!hasCopywriter()) return NextResponse.json({ error: "no-key" }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const tpl = templateById(b.template);
  if (!tpl) return NextResponse.json({ error: "Unknown template." }, { status: 400 });
  const s = { type: "STRING" };
  const schema = { type: "OBJECT", properties: Object.fromEntries(tpl.fields.map((f) => [f.key, s])), required: tpl.fields.map((f) => f.key) };
  const prompt = fillPrompt(tpl, {
    product: { name: String(b.product?.name || "the product").slice(0, 120), price: Number(b.product?.price) || null, was: Number(b.product?.was) || null, about: String(b.product?.about || "").slice(0, 1200) },
    brand: { name: String(b.brand?.name || "").slice(0, 60), site: String(b.brand?.site || "").slice(0, 80), tone: (b.brand?.tone || []).slice(0, 4), voiceLine: String(b.brand?.voiceLine || "").slice(0, 200) },
    lang: ["en", "hl", "hi"].includes(b.lang) ? b.lang : "en",
    current: Object.fromEntries(tpl.fields.map((f) => [f.key, String(b.current?.[f.key] ?? "").slice(0, 600)])),
    idea: String(b.idea || "").slice(0, 400),
  });
  let out: Record<string, string>;
  try { out = await copyJsonStrict<Record<string, string>>(prompt, schema); }
  catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 502 }); }
  // a line left half-written gets one quick repair; if it still isn't finished, the template's own line is used
  const cur: Record<string, string> = Object.fromEntries(tpl.fields.map((f) => [f.key, String(b.current?.[f.key] ?? "").slice(0, 600)]));
  let bad = unfinishedFields(tpl, out, cur);
  if (bad.length) {
    try {
      const fx = await copyJsonStrict<Record<string, string>>(finishPrompt(bad, out, cur), { type: "OBJECT", properties: Object.fromEntries(bad.map((k) => [k, s])), required: bad });
      for (const k of bad) if (String(fx?.[k] ?? "").trim()) out[k] = String(fx[k]);
    } catch { /* falls back below */ }
    bad = unfinishedFields(tpl, out, cur);
    for (const k of bad) out[k] = cur[k] || out[k];
  }
  const t = keepReviewsReal(tpl, Object.fromEntries(tpl.fields.map((f) => [f.key, String(out[f.key] ?? "").slice(0, 600)])), String(b.product?.about || ""));
  return NextResponse.json({ t });
}
