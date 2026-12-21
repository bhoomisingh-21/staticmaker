// The creative director. Two jobs, both pure text (no network), so they're easy to test and tune:
//   conceptBrief() → the instruction that asks a text model for 3 DISTINCT ad concepts
//   imagePrompt()  → the brief handed to the image model to paint one finished ad
// "Not generic" comes from here: the real product photo, the brand's own colours/type/tone,
// a specific scene tied to how the product is really used, exact copy, and a list of AI clichés to avoid.
import type { Idea } from "./templates";

export type Aspect = "1:1" | "4:5" | "9:16";
export type Lang = "en" | "hl" | "hi";
export type Vibe = "safe" | "spicy" | "wild";
export type AdText = { headline: string; sub: string; badge: string; cta: string };
export type Concept = {
  title: string; angle: string; why: string;
  scene: string; composition: string; style: string;
  copy: AdText; primary: string;
};
export type BrandIn = { name: string; colors: string[]; fonts: string[]; tone: string[]; voiceLine?: string; hinglish?: boolean; site?: string };
export type ProductIn = { name: string; price?: number | null; was?: number | null; about?: string };
export type RefIn = { headline?: string; angle?: string; hook?: string; brand?: string; format?: string; offer?: string } | null;
export type Brief = {
  brand: BrandIn; product: ProductIn; ref: RefIn; ideas: Idea[]; idea: string;
  offer: string; trust: string[]; lang: Lang; vibe: Vibe; count: number;
};

const rupee = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const LANG: Record<Lang, string> = {
  en: "English",
  hl: "Hinglish (Hindi words in Roman letters mixed with English, the way Indian D2C brands write on Instagram)",
  hi: "Hindi in Devanagari script (keep brand and product names in their original spelling)",
};
const VIBE: Record<Vibe, string> = {
  safe: "Safe: proven, clean, premium; clarity over cleverness.",
  spicy: "Spicy: bolder hook, more contrast and attitude, still on-brand.",
  wild: "Full wild: break the category's visual rules; surprising scene or typography; still instantly clear what's being sold.",
};

export function conceptBrief(b: Brief): string {
  const p = b.product;
  const price = p.price ? ` · price ${rupee(p.price)}${p.was && p.was > p.price ? ` (was ${rupee(p.was)})` : ""}` : "";
  const picked = b.ideas.length
    ? b.ideas.map((i) => `- ${i.kind === "funnel" ? "Angle" : "Look"} "${i.name}": ${i.direct}`).join("\n")
    : "- None picked: choose the 3 strongest, clearly different angles for this product.";
  return `You are the creative director of a top Indian D2C performance agency. Write ${b.count} static Meta ad concepts for ONE product.
The product photo is attached${b.ref ? ", and possibly a competitor's winning ad for reference" : ""}. Look at the photo carefully: describe the product as it really is.

BRAND: ${b.brand.name}${b.brand.site ? ` (${b.brand.site})` : ""} · colours ${b.brand.colors.slice(0, 5).join(", ")} · type ${b.brand.fonts.slice(0, 2).join(", ") || "not known"} · tone ${b.brand.tone.join(", ") || "friendly"}${b.brand.voiceLine ? ` · how they write: "${b.brand.voiceLine}"` : ""}
PRODUCT: ${p.name}${price}${p.about ? ` · about: ${p.about}` : ""}
OFFER: ${b.offer || "none"} · TRUST POINTS THEY CONFIRMED: ${b.trust.join(", ") || "none"}
${b.ref ? `WINNING AD TO LEARN FROM (use its angle and structure only, never its words, brand or product): headline "${b.ref.headline || "-"}", angle "${b.ref.angle || "-"}", hook "${b.ref.hook || "-"}", format ${b.ref.format || "-"}` : ""}
TEMPLATES PICKED:
${picked}
${b.idea ? `THE USER'S OWN IDEA (follow it closely): ${b.idea}` : ""}
VIBE: ${VIBE[b.vibe]}
LANGUAGE for all ad text: ${LANG[b.lang]}

Rules:
- Each concept must be clearly different from the others (different scene, composition and hook).${b.ideas.length ? " All of them must follow the picked template(s)." : ""}
- "scene": one specific, filmable sentence: a real place or surface, props that belong to how this product is actually used, time of day and light. No vague words like "aesthetic background" or "vibrant gradient".
- "composition": where the product, headline, badge and button sit, and what the eye sees first.
- "style": photography or illustration style, lens/light, colour use from the brand palette.
- copy.headline max 6 words, copy.sub max 10 words, copy.badge max 3 words (the offer, or ""), copy.cta 2-3 words. "primary" = 1-2 short lines for the Meta caption.
- Never invent numbers, ratings, reviews, awards, ingredients, medical or "guaranteed" claims. Only use facts given above.
- "why": one line on why this should work for Indian shoppers. "angle": 2-4 words naming the angle.`;
}

export const conceptSchema = (() => {
  const s = { type: "STRING" };
  const copy = { type: "OBJECT", properties: { headline: s, sub: s, badge: s, cta: s }, required: ["headline", "sub", "badge", "cta"] };
  const c = { type: "OBJECT", properties: { title: s, angle: s, why: s, scene: s, composition: s, style: s, copy, primary: s }, required: ["title", "angle", "why", "scene", "composition", "style", "copy", "primary"] };
  return { type: "OBJECT", properties: { concepts: { type: "ARRAY", items: c } }, required: ["concepts"] };
})();

export type Inputs = { product: boolean; logo: boolean; ref: boolean; current: boolean };
const DIMS: Record<Aspect, string> = { "1:1": "square 1:1", "4:5": "portrait 4:5 (1080×1350 Meta feed)", "9:16": "vertical 9:16 (1080×1920 Stories/Reels)" };

export function imagePrompt(o: {
  mode: "new" | "edit" | "resize" | "variation"; aspect: Aspect; concept: Concept; brand: BrandIn; product: ProductIn;
  inputs: Inputs; instruction?: string; offer?: string; lang: Lang; ideas: Idea[];
}): string {
  const { concept: c, brand, product: p } = o;
  // Number the attached images in the order /api/generate sends them
  const order: string[] = [];
  if (o.inputs.current) order.push("CURRENT AD");
  if (o.inputs.product) order.push("PRODUCT");
  if (o.inputs.logo) order.push("LOGO");
  if (o.inputs.ref) order.push("REFERENCE");
  const n = (k: string) => order.indexOf(k) + 1;
  const imgs = [
    o.inputs.current ? `Image ${n("CURRENT AD")} is the CURRENT AD we are working on.` : "",
    o.inputs.product ? `Image ${n("PRODUCT")} is the REAL PRODUCT photo. Reproduce this exact product: same shape, proportions, colours, materials, label design and any printed text or logo on it. Do not redesign, restyle, rename or add new text to the product itself.` : "",
    o.inputs.logo ? `Image ${n("LOGO")} is the brand logo. Place it small and unaltered (top-left or bottom-centre).` : "",
    o.inputs.ref ? `Image ${n("REFERENCE")} is another brand's winning ad. Borrow ONLY its idea and structure (angle, layout logic, visual hierarchy). Do NOT copy its brand name, product, words, people, logo or exact colours.` : "",
  ].filter(Boolean).join("\n");

  const price = p.price ? `Price shown as ${rupee(p.price)}${p.was && p.was > p.price ? ` with ${rupee(p.was)} struck through next to it` : ""}.` : "";
  const text = [
    c.copy.headline && `Headline: "${c.copy.headline}"`,
    c.copy.sub && `Sub-line: "${c.copy.sub}"`,
    c.copy.badge && `Badge: "${c.copy.badge}"`,
    c.copy.cta && `Button: "${c.copy.cta}"`,
  ].filter(Boolean).join(" · ");
  const safe = o.aspect === "9:16"
    ? "Keep ALL text and the product out of the top 14% and bottom 20% of the frame (Instagram UI covers them)."
    : "Keep all text at least 6% away from every edge.";

  const head = {
    new: "Create a finished, ready-to-run static Meta ad.",
    edit: `Edit the CURRENT AD. Change ONLY this: ${o.instruction}. Keep everything else the same: product, layout, colours and text, unless the change asks otherwise.`,
    resize: `Recompose the CURRENT AD as a ${DIMS[o.aspect]} ad. Same concept, product, text and colours; rearrange the layout so it fits the new shape naturally (don't just crop or stretch).`,
    variation: "Make a fresh variation of the CURRENT AD: same message, product and text, but a new scene and composition so it can be A/B tested.",
  }[o.mode];

  return `You are a senior art director at a top Indian D2C ad agency. ${head}

FORMAT: ${DIMS[o.aspect]}. ${safe}
${imgs}

BRAND: ${brand.name}. Palette: ${brand.colors.slice(0, 5).join(", ")} (lead with ${brand.colors[0] || "the brand colour"}). Headline typeface in the spirit of ${brand.fonts[0] || "a bold modern grotesk"}. Tone: ${brand.tone.join(", ") || "friendly, clear"}.
PRODUCT: ${p.name}${p.about ? ` (${p.about})` : ""}. ${price}
CONCEPT: ${c.title} (${c.angle}).
Scene: ${c.scene}
Composition: ${c.composition}
Style: ${c.style}${o.ideas.length ? "\nTemplate direction: " + o.ideas.map((i) => i.direct).join(" ") : ""}

TEXT ON THE AD. Render exactly as written, spelled exactly, and add NO other words: ${text || "none"}.${o.lang === "hi" ? " Devanagari must be correct and properly joined." : ""}

QUALITY BAR: looks like a real agency ad that would win in an Indian Instagram feed. Commercial photography quality: real materials, believable light, natural contact shadows, crisp product edges. Professional typography with clear hierarchy, generous margins, readable on a phone at feed size. One clear focal point.
AVOID: generic gradient blobs, random sparkles or bokeh, stock-photo clichés, plastic AI skin, distorted hands or faces, gibberish or misspelled text, extra text not listed above, fake star ratings, reviews, awards, certifications or claims, watermarks, borders, phone mockups or frames around the ad.`;
}

// Built-in concepts when no text AI is available: still specific, driven by the picked templates
export function fallbackConcepts(b: Brief): Concept[] {
  const name = b.product.name;
  const deal = b.offer || (b.product.price && b.product.was && b.product.was > b.product.price ? `${Math.round((1 - b.product.price / b.product.was) * 100)}% OFF` : "");
  const base: Concept[] = [
    { title: "Hero on home turf", angle: "Product hero", why: "Clear product, clear promise: fastest read in the feed.", scene: `${name} on a real surface where it's used every day, warm morning window light, one or two props from that routine.`, composition: "Product large in the lower two-thirds, headline across the top, button bottom-right.", style: "Photoreal commercial product photography, 50mm, soft natural light, brand colours in props and backdrop.", copy: { headline: b.ref?.headline ? "Your new everyday favourite" : `Meet ${name}`, sub: b.idea || b.product.about || `By ${b.brand.name}`, badge: deal, cta: "Shop now" }, primary: `${name} by ${b.brand.name}.` },
    { title: "Offer that pops", angle: "Offer-led", why: "A clear deal turns 'later' into 'now'.", scene: `${name} on a bold seamless backdrop in the brand's lead colour, hard studio light with a crisp shadow.`, composition: "Offer huge in the top half, product overlapping it, button below.", style: "Poster-style studio shot, high contrast, two brand colours.", copy: { headline: deal || "Made for you", sub: name, badge: deal ? "Today only" : "", cta: "Grab yours" }, primary: deal ? `${deal} on ${name}.` : `${name}, now in stock.` },
    { title: "Trust first", angle: "Reassurance", why: "Removes the first-order fear for Indian shoppers.", scene: `${name} on a clean light surface with gentle daylight, a neat row of small trust icons below.`, composition: "Product centre, headline top, trust row under the product, button bottom.", style: "Clean, airy product photography with brand-colour accents.", copy: { headline: b.trust[0] ? `${b.trust[0]}. Try it.` : "Try it, risk-free", sub: b.trust.slice(1, 3).join(" · ") || name, badge: deal, cta: "Order now" }, primary: `${name}. ${b.trust.join(" · ")}`.trim() },
  ];
  return base.slice(0, b.count);
}
