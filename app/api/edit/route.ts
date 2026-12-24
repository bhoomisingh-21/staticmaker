// POST /api/edit → one change to the ad the person is looking at, in their own words:
// "make the headline funnier", "add my product photo at the top", "use my logo", "in Hinglish".
// Answers with only what changes, so everything else stays exactly as it was.
// Cloudflare Workers AI text first, Gemini as backup. Without either, the page does the rule-based part alone.
import { NextResponse } from "next/server";
import { copyJsonStrict, hasCopywriter } from "@/lib/ai/text";
import { templateById } from "@/lib/templates";
import { guard } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 60;
const str = (v: unknown, n: number) => String(v ?? "").slice(0, n);
const LANGS: Record<string, string> = { en: "English", hl: "Hinglish (Hindi in Latin letters, mixed with English)", hi: "Hindi in Devanagari" };

export async function POST(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  if (!hasCopywriter()) return NextResponse.json({ error: "no-key" }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const tpl = templateById(b.template);
  if (!tpl) return NextResponse.json({ error: "Unknown template." }, { status: 400 });
  const cur = Object.fromEntries(tpl.fields.map((f) => [f.key, str(b.current?.[f.key], 600)]));
  const p = b.product || {};
  const price = Number(p.price) ? ` · price ₹${Math.round(p.price)}${Number(p.was) > Number(p.price) ? ` (MRP ₹${Math.round(p.was)})` : ""}` : "";
  const prompt = `You are editing ONE static Meta ad that is already made. Do exactly what the person asks, nothing more.

FORMAT: "${tpl.name}". Why it works: ${tpl.why}
BRAND: ${str(b.brand?.name, 60)} · PRODUCT: ${str(p.name, 120)}${price}${p.about ? ` · about: ${str(p.about, 300)}` : ""}
LANGUAGE NOW: ${LANGS[b.lang] || "English"}
PRODUCT PHOTO: ${b.hasPhoto ? (b.photoShown ? "already shown in this format" : "available, not shown yet") : "none uploaded"}
LOGO: ${b.hasLogo ? (b.logoShown ? "already shown" : "available, not shown yet") : "none found (ask them to upload it with 📎)"}

CURRENT WORDS (field: text):
${tpl.fields.map((f) => `- ${f.key} (${f.label}${f.kind === "list" ? ", one item per line" : ""}): ${JSON.stringify(cur[f.key])}`).join("\n")}

THE PERSON ASKS: ${str(b.ask, 500)}

Return JSON with:
- "reply": one short, friendly sentence saying what you changed (or what you need from them). No emojis at the start.
- "words": ONLY the fields whose text must change for this request, with their full new text. Keep every other field out. Keep the format's device (a chat still reads like a chat, a letter like a letter). Same number of lines as now unless they ask otherwise. If the request is only about the photo, logo, size or language, return {} here (except a language change: then rewrite every field in the new language).
- "product": only if they ask about the product photo: {"show": true|false, "corner": "top-left"|"top-right"|"bottom-left"|"bottom-right", "size": "s"|"m"|"l"}. Pick a corner where the format has empty space.
- "logo": only if they ask about the logo: {"show": true|false, "corner": one of the four corners}.
- "lang": only if they ask for another language: "en", "hl" or "hi".
- "size": only if they ask for another size: "1:1", "4:5" or "9:16".
Rules: never invent customer names, reviews, ratings, numbers, awards or medical claims; use [brackets] for anything you don't know. Prices only from above.`;
  const S = { type: "STRING" }, B = { type: "BOOLEAN" };
  const schema = { type: "OBJECT", properties: {
    reply: S, words: { type: "OBJECT", properties: Object.fromEntries(tpl.fields.map((f) => [f.key, S])) },
    product: { type: "OBJECT", properties: { show: B, corner: S, size: S } }, logo: { type: "OBJECT", properties: { show: B, corner: S } }, lang: S, size: S,
  }, required: ["reply"] };
  try {
    const out = await copyJsonStrict<Record<string, unknown>>(prompt, schema, 0.7);
    const w = (out.words && typeof out.words === "object" ? out.words : {}) as Record<string, unknown>;
    const words = Object.fromEntries(tpl.fields.filter((f) => typeof w[f.key] === "string" && String(w[f.key]).trim() && w[f.key] !== cur[f.key]).map((f) => [f.key, str(w[f.key], 600)]));
    return NextResponse.json({ reply: str(out.reply, 300), words, product: out.product ?? undefined, logo: out.logo ?? undefined, lang: out.lang ?? undefined, size: out.size ?? undefined });
  } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 502 }); }
}
