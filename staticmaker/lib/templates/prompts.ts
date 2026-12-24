// Text the AI sees. Kept here (pure functions) so the server routes and the free Puter fallback
// in the browser ask for exactly the same thing.
import type { Lang, Template } from "./types";

const LANG: Record<Lang, string> = {
  en: "English",
  hl: "Hinglish (Hindi words in Roman letters mixed with English, the way Indian D2C brands write on Instagram)",
  hi: "Hindi in Devanagari script (keep brand and product names in their original spelling)",
};

export type FillIn = {
  product: { name: string; price?: number | null; was?: number | null; about?: string };
  brand: { name: string; site?: string; tone?: string[]; voiceLine?: string };
  lang: Lang;
  current: Record<string, string>;
  idea?: string;
};

// Ask for the template's words, rewritten for this product, in the same shape as the example
export function fillPrompt(tpl: Template, i: FillIn): string {
  const p = i.product;
  const price = p.price ? ` · price ₹${Math.round(p.price)}${p.was && p.was > p.price ? ` (MRP ₹${Math.round(p.was)})` : ""}` : "";
  const fields = tpl.fields.map((f) => `- ${f.key} (${f.label}${f.kind === "list" ? ", one item per line" : ""}${f.hint ? "; " + f.hint : ""}): example → ${JSON.stringify(i.current[f.key] ?? "")}`).join("\n");
  return `You write static Meta ads for Indian D2C brands. Fill in ONE ad template for the product below.

TEMPLATE: "${tpl.name}" (${tpl.stage.toUpperCase()}). Why it works: ${tpl.why}
Keep the format's device intact (e.g. a search autocomplete must read like real searches; a chat must read like real friends texting; a letter must sound like a person).
BRAND: ${i.brand.name}${i.brand.site ? ` (${i.brand.site})` : ""}${i.brand.tone?.length ? ` · tone: ${i.brand.tone.join(", ")}` : ""}${i.brand.voiceLine ? ` · how they write: "${i.brand.voiceLine}"` : ""}
PRODUCT: ${p.name}${price}${p.about ? ` · about: ${p.about}` : ""}
${i.idea ? `THE USER'S IDEA (follow it): ${i.idea}\n` : ""}LANGUAGE: ${LANG[i.lang]}

FIELDS (match each example's length and number of lines; the example is for a different product):
${fields}

Rules:
- Short, specific, punchy. Sound like a person, not a brochure.
- NEVER invent customer names, reviews, ratings, survey numbers, awards, press mentions, stock counts or medical claims.
  If a field needs one of those and you don't have it, write a placeholder in square brackets, e.g. [real customer review] or [real number].
- Prices and discounts: only use the price and MRP given above.
- Return ONLY a JSON object with exactly these keys: ${tpl.fields.map((f) => f.key).join(", ")}.`;
}

export type PhotoIn = { product: string; brand: string; scene: string; space: "top" | "left" | "right" | "bottom" | "none"; colors?: string[] };

// The AI photoshoot: a realistic photo of THEIR product in a scene. No text: words are drawn by the template.
export function photoPrompt(i: PhotoIn): string {
  const room = i.space === "none" ? "" : ` Leave calm, empty space in the ${i.space} third of the frame for text to be added later.`;
  return `Professional product photograph for an Indian D2C brand's Instagram ad.
The product is the one in the reference image: ${i.product} by ${i.brand}. Keep it EXACTLY as it is: same shape, proportions, colours, cap, label and printed text. Do not redesign, rename or add anything to it.
Scene: ${i.scene}.${room}
Natural, believable light with soft realistic shadows where the product touches the surface; shallow depth of field; shot on a full-frame camera, 50mm.${i.colors?.length ? ` Let the props and background pick up these brand colours subtly: ${i.colors.slice(0, 3).join(", ")}.` : ""}
Do NOT add any text, words, logos, watermarks, price tags, hands with extra fingers, or extra copies of the product.`;
}
