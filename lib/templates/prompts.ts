import { matchRecipe } from "@/lib/photo/recipes";
// Text the AI sees. Kept here (pure functions) so the server routes and the free Puter fallback
// in the browser ask for exactly the same thing.
import type { Lang, Template } from "./types";
import { DEFAULT_LAYOUT, type DesignCopy, type DesignLayout } from "./director";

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
REPLICATE the example: same idea, same structure, same rhythm and joke, line for line. Only change what it is about, so it fits THIS product and the problem it solves for its buyer. Never leave words about the example's product (a different product) in your answer.
BRAND: ${i.brand.name}${i.brand.site ? ` (${i.brand.site})` : ""}${i.brand.tone?.length ? ` · tone: ${i.brand.tone.join(", ")}` : ""}${i.brand.voiceLine ? ` · how they write: "${i.brand.voiceLine}"` : ""}
PRODUCT: ${p.name}${price}${p.about ? `\nPRODUCT FACTS (from its own page; the only things you may claim): ${p.about}` : ""}
${i.idea ? `THE USER'S IDEA (follow it): ${i.idea}\n` : ""}LANGUAGE: ${LANG[i.lang]}

FIELDS (match each example's length and number of lines; the example is for a different product; a line break in an example only shows where that text wraps, so every field must still end as a finished thought, never stopping mid-sentence):
${fields}

Rules:
- Short, specific, punchy. Sound like a person, not a brochure.
- Sound like a sharp Indian D2C brand, specific and human. Never use these words: elevate, unlock, transform, journey, game-changer, cool deal, steal, vibes, magic, level up. Keep the product's real name (shorten it, never rename it).
- Write about what this product really is (its category, material, use), from the PRODUCT FACTS. Never carry over the example's category: no skin, serum, protein, energy or other claims that belong to the example's product.
- NEVER invent customer names, reviews, comments, ratings, survey numbers, results or timelines (like "in 4 weeks"), awards, press mentions, stock counts or health claims.
- Customer comments, reviews and testimonials: use ONLY the REAL REVIEWS in the product facts, quoted word for word with the reviewer's name. For every one you don't have, write exactly "[name] | [add a real customer comment]" (or just "[add a real customer comment]" if the field has no name part). Never put made-up words next to a placeholder.
- Other missing details: a placeholder in square brackets, e.g. [add your real number].
- Prices and discounts: only use the price and MRP given above, written exactly. Never write any other amount.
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

// ── The planner: reads what the person typed and decides what to change ──
export type PlanIn = {
  ask: string;
  product: { name: string; price?: number | null; was?: number | null; about?: string };
  brand: { name: string; primary: string; second: string; ink: string; paper: string };
  current: { tplId: string; size: string; lang: Lang; hasAd: boolean };
  catalog: { id: string; name: string; stage: string; why: string; usesPhoto?: boolean }[];
};
export type Plan = {
  reply: string;         // one short friendly line back to the person
  template: string;      // a catalog id, or "keep"
  size: string;          // "1:1" | "4:5" | "9:16" | "keep"
  lang: string;          // "en" | "hl" | "hi" | "keep"
  colors: { primary: string; second: string; ink: string; paper: string } | null; // only when they ask for a mood/theme/colour change
  brief: string;         // instructions for the copywriter, "" if the words should stay
  photo: string;         // a photoshoot scene if they asked for a photo/scene, else ""
};
export function planPrompt(i: PlanIn): string {
  const p = i.product;
  return `You are the creative director inside an ad maker for Indian D2C brands. The person typed a request. Decide what to change in their static ad.

PRODUCT: ${p.name}${p.price ? ` · ₹${Math.round(p.price)}` : ""}${p.was && p.price && p.was > p.price ? ` (MRP ₹${Math.round(p.was)})` : ""}${p.about ? ` · ${p.about.slice(0, 300)}` : ""}
BRAND: ${i.brand.name} · colours now: main ${i.brand.primary}, second ${i.brand.second}, text ${i.brand.ink}, background ${i.brand.paper}
NOW SHOWING: ${i.current.hasAd ? `template "${i.current.tplId}", size ${i.current.size}, language ${i.current.lang}` : "nothing yet (pick the best template)"}

THE REQUEST: """${i.ask}"""

TEMPLATES (id · stage · why it works):
${i.catalog.map((t) => `${t.id} · ${t.stage} · ${t.why}${t.usesPhoto ? " (shows a lifestyle photo)" : ""}`).join("\n")}

Decide:
- template: "keep" if the current one still fits the request; otherwise the id that best fits (a sale/offer/festival discount → a BOFU offer format; awareness → TOFU; proof/reviews → MOFU). If nothing is showing yet, always pick one.
- size: "1:1" for square/feed post, "4:5" for portrait feed, "9:16" for story/reel, else "keep".
- lang: "en", "hl" (Hinglish) or "hi" (Hindi) only if they ask, else "keep".
- colors: ONLY if they ask for a theme, mood, festival or colour (e.g. Christmas → deep red, pine green, near-black text, warm cream background; Diwali → marigold, deep maroon). Use 6-digit hex. Keep text readable on the background. Otherwise null.
- brief: what the copywriter should do with the words, in one or two sentences (theme, tone like "quirky", angle, audience). "" if the words should not change (e.g. they only asked for a size).
- photo: a short scene description if they asked for a photo, photoshoot or background scene, else "".
- reply: one short, warm line saying what you're doing (no questions unless the request is truly unclear).
Return ONLY JSON with keys: reply, template, size, lang, colors, brief, photo.`;
}

// ── AI design: the whole ad drawn by an image model (words included), like ChatGPT does ──
export { DEFAULT_LAYOUT, type DesignCopy, type DesignLayout };
export type DesignIn = {
  ask: string; lang: Lang;
  product: { name: string; price?: number | null; was?: number | null; about?: string };
  brand: { name: string; primary: string; second: string; ink: string; paper: string };
  prev?: DesignCopy | null;
};
const rs = (n?: number | null) => (n ? "₹" + Math.round(n).toLocaleString("en-IN") : "");

// Step 1 (text model, free): the words and the scene
export function designCopyPrompt(i: DesignIn): string {
  const p = i.product;
  return `You are the copywriter and art director for a static Meta ad (Instagram/Facebook feed) for an Indian D2C brand.
PRODUCT: ${p.name}${p.price ? ` · price ${rs(p.price)}` : ""}${p.was && p.price && p.was > p.price ? ` (MRP ${rs(p.was)})` : ""}${p.about ? ` · ${p.about.slice(0, 300)}` : ""}
BRAND: ${i.brand.name}
${i.prev ? `CURRENT AD: headline "${i.prev.headline}", subline "${i.prev.sub}", button "${i.prev.cta}", badge "${i.prev.badge}", scene: ${i.prev.scene}, style: ${i.prev.style}, layout: ${JSON.stringify(i.prev.layout || DEFAULT_LAYOUT)}\nTHE CHANGE THEY WANT: """${i.ask}"""\nChange ONLY what the request asks for. Copy every other value exactly as it is now (same headline, scene and style unless they ask to change them).` : `WHAT THEY WANT: """${i.ask}"""`}
LANGUAGE for the words: ${LANG[i.lang]}

Write:
- headline: 2 to 7 words. Scroll-stopping, specific, witty when it fits (e.g. "Deck the halls. Drop the needle."). No hashtags.
- sub: 3 to 8 words that say what it is or why it's good.
- cta: 2 to 3 words for the button (e.g. "Shop now", "Meet Aqua Vinyl").
- badge: a short sticker like "40% OFF" ONLY if there is a real discount from the prices above (compute it), else "".
- scene: one or two sentences describing a believable, premium photo scene for the product that fits the request (props, surface, light, season). Keep props minimal unless asked.
- style: a few words on the look (e.g. "warm cosy evening, bokeh lights" or "bright clean minimal").
- layout (how the words sit on the photo), an object:
  align: "left" or "center" (center when they say center/centre/middle align).
  cta: "right", "center" (button centred) or "none".
  price: "price" (₹ price with MRP struck), "discount" (show the % OFF instead of the price), "both", or "none".
  badge: "corner" (round sticker top-right), "under" (a pill under the headline, never covering text) or "none". If they say the sticker hides/covers the headline, use "under".
  zoom: 1 to 1.5. Make it bigger (1.25-1.4) when they want the product bigger/closer; also make the scene a closer shot.
  shade: "soft" or "strong" (strong when they want more contrast or the text is hard to read).
  size: "m", "l" or "xl" headline size (bigger when they ask for bolder/bigger text).
Never invent reviews, ratings, awards or numbers. Return ONLY JSON with keys headline, sub, cta, badge, scene, style, layout.`;
}

// Step 2 (image model): the finished ad, words spelled exactly
export function designPrompt(i: { copy: DesignCopy; product: DesignIn["product"]; brand: DesignIn["brand"]; aspect: string; edit: boolean; ask?: string; keep?: string[]; change?: string; hasRef?: boolean; logo?: boolean; tplRef?: boolean; extra?: string }): string {
  const c = i.copy, p = i.product, L = c.layout;
  // A template they picked, already filled with their words and drawn: recreate that exact layout, polished
  if (i.tplRef && !i.edit) return `Design a finished, ready-to-post static ad for Instagram and Facebook. The FIRST reference image is the real product. The LAST reference image is the ad's layout, already filled with its words: recreate THAT ad.

KEEP THE LAYOUT: the same format and structure, with the same sections, rows, cards, bubbles, replies, labels, icons, lines and buttons, in the same order and positions and at the same sizes. If it is a forum thread, a chat, a review, a timeline, a comparison, a list or a search result, it must still clearly be that. Do not turn it into a plain product ad.
KEEP THE WORDS: every word exactly as written in the layout, in the same places and at the same sizes, spelled exactly. Leave out any text in [square brackets]. Add no headline, price pill, sticker, rating or button that is not in the layout.${i.extra ? `\nALSO: ${i.extra}` : ""}
THE PRODUCT: wherever the layout shows the product, show the real product from the FIRST reference EXACTLY: same shape, proportions, colours, materials and printed text. Do not redesign or rename it.${(() => { const r = matchRecipe(`${p.name} ${p.about || ""}`); return r ? ` ${r.hero}` : ""; })()}
MAKE IT PREMIUM: clean, sharp and polished, like a top D2C brand's ad. Keep the layout's colours and type style unless they look broken. Real light and soft shadows on the product.
FORMAT: ${i.aspect}${i.aspect === "9:16" ? " (story). Keep the top 14% and bottom 20% free of text." : " feed post."}
No brand logo drawn by you${i.logo ? " (the real logo is placed afterwards, so keep the top-left corner calm)" : ""}, no watermarks, no QR codes, no extra products, no misspelled words.`;
  const price = rs(p.price), was = p.was && p.price && p.was > p.price ? rs(p.was) : "";
  const tall = i.aspect === "9:16";
  const lay = L ? `\nLAYOUT: text ${L.textPos === "split" ? "in a left column, product on the right" : `at the ${L.textPos}`}, ${L.align === "center" ? "centre-aligned" : "left-aligned"}; button ${L.cta === "none" ? "hidden" : L.cta === "center" ? "centred" : "bottom-right"}; ${L.price === "discount" ? "show the % OFF instead of the price" : L.price === "none" ? "no price" : "price bottom-left"}${L.pills.length ? `; small pills: ${L.pills.map((x) => `"${x}"`).join(", ")}` : ""}${L.coupon ? `; a dashed coupon pill "Use code ${L.coupon}"` : ""}${L.arrow ? `; a hand-drawn arrow pointing at the product with the handwritten label "${L.arrow}"` : ""}${L.circle !== "none" ? `; a hand-drawn circle around the ${L.circle}` : ""}${L.frame ? `; a ${L.frame} border` : ""}${L.look === "cutout" ? `; the real product on a clean ${L.bg || "light"} background with a real soft shadow (no scene)` : ""}.` : "";
  return `${i.edit ? `The FIRST reference image is the current version of this ad. Make the new version with ONLY this change: "${i.change || i.ask || "refresh it"}".${i.keep?.length ? ` Keep these EXACTLY as they are: ${i.keep.join(", ")}.` : ""} Keep everything else (layout, product, people, objects, light) identical. The SECOND reference image is the real product.` : `Design a finished, ready-to-post static ad for Instagram and Facebook. The ${i.hasRef ? "FIRST" : ""} reference image is the real product.`}${i.hasRef ? ` The LAST reference image is an ad to copy: match its layout, composition, crop, typography style and text positions as closely as possible, but with this product, brand and words.` : ""}

PRODUCT: ${p.name} by ${i.brand.name}. Show it EXACTLY as in the product reference: same shape, proportions, colours, materials, buttons and printed text. Do not redesign or rename it. One product only, as the hero, large and sharp.${(() => { const r = matchRecipe(`${p.name} ${p.about || ""}`); return r ? `\nSHOW IT AT ITS BEST: ${r.hero} AVOID: ${r.avoid}.` : ""; })()}
SCENE: ${c.scene}
LOOK: ${c.style}. Photoreal, premium, like a top D2C brand's ad: natural light, real shadows and reflections, shallow depth of field.
FORMAT: ${i.aspect} ${tall ? "(story). Keep the top 14% and bottom 20% free of text." : "feed post."}

TEXT ON THE AD. Spell every word exactly as written, nothing else:
1. NO brand name or logo anywhere (an AI-drawn logo always comes out wrong): leave the top-left corner (about 26% of the width, 10% of the height) as calm, empty background.${i.logo ? " The real logo is placed there afterwards." : ""}
2. Headline: "${c.headline}" in a big, bold, modern sans-serif, at most 2 lines.${c.sub ? `\n3. Subline: "${c.sub}" smaller, under the headline.` : ""}
${price ? `4. Price: "${price}" in bold inside a rounded pill filled with ${i.brand.primary}${was ? `, with "${was}" struck through beside it` : ""}.` : ""}
${c.badge ? `5. A small round sticker: "${c.badge}".` : ""}
6. A rounded button: "${c.cta}".

Brand colours: ${i.brand.primary} (main), ${i.brand.second} (accent), text ${i.brand.ink}. Use them for the pill, button and headline accent.
Layout: text sits on calm areas, never covering the product; generous margins; clear hierarchy (headline, then product, then price and button).
Do NOT add any other text, fake logos, watermarks, QR codes, star ratings, extra products or misspelled words. The product must look real, not AI: true materials, real proportions, natural imperfections.${lay}`;
}

// Lines the copywriter left half-written ("…just got a little"): the example ended its thought, this one stops mid-way
const DANGLING = /\b(a|an|the|and|or|but|to|of|for|with|your|my|our|its|their|is|are|was|were|be|just|got|get|gets|so|from|that|this|these|little|than|into|as|it's|you're|we're|very|comes|has|have|will|can)$/i;
export function unfinishedFields(tpl: Template, out: Record<string, string>, example: Record<string, string>): string[] {
  return tpl.fields.filter((f) => {
    const t = String(out[f.key] ?? "").trim(), ex = String(example[f.key] ?? "").trim();
    if (!t || /\[/.test(t) || f.kind === "list" || t.length < 12) return false;
    const last = t.split(/\s+/).pop() || "";
    if (DANGLING.test(last.replace(/[^\p{L}'’]/gu, ""))) return true;
    const exDone = /[.!?…)"”\p{Extended_Pictographic}]$/u.test(ex), tDone = /[.!?…)"”\p{Extended_Pictographic}\d%]$/u.test(t);
    return exDone && !tDone && ex.length > 30 && t.length < ex.length * 0.75;
  }).map((f) => f.key);
}
export function finishPrompt(keys: string[], out: Record<string, string>, example: Record<string, string>): string {
  return `These ad lines stop in the middle of a sentence. Rewrite each one so it is a complete, natural line with the same meaning, about the same length as its example (never longer than the example by more than a few words). Keep any product name, price or emoji that is there.
${keys.map((k) => `- ${k}: now "${out[k]}" · example of the finished shape: "${example[k] ?? ""}"`).join("\n")}
Return ONLY a JSON object with exactly these keys: ${keys.join(", ")}.`;
}

// Safety net on the copywriter's answer: in fields that show customer comments, reviews or testimonials, any line
// that isn't a real quote from the product page becomes a clear placeholder, so nothing invented reads as genuine.
const REVIEWISH = /\b(reviews?|comments?|testimonials?|quotes?|feedback)\b/i;
export function keepReviewsReal(tpl: Template, t: Record<string, string>, about = ""): Record<string, string> {
  const real = (about.split("REAL REVIEWS from its page:")[1] || "").toLowerCase();
  const isReal = (line: string) => { const words = line.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 3); return words.length >= 2 && words.filter((w) => real.includes(w)).length >= Math.ceil(words.length * 0.7); };
  const out = { ...t };
  for (const f of tpl.fields) {
    const rev = REVIEWISH.test(f.key + " " + f.label) && (!/^quotes?$/i.test(f.key) || /review|testimonial|customer|comment|said|dm|inbox/i.test(`${tpl.name} ${tpl.why || ""}`));
    if (!rev || !out[f.key]) continue;
    out[f.key] = out[f.key].split("\n").map((line) => {
      const [who, ...rest] = line.split("|"), text = rest.length ? rest.join("|").trim() : who.trim();
      if (!/\[/.test(text) && isReal(text)) return line;
      return rest.length ? `${/\[/.test(who) || !isReal(text) ? "[name]" : who.trim()} | [add a real customer comment]` : "[add a real customer comment]";
    }).join("\n");
  }
  return out;
}
