// One catalogue of ad ideas, used by /templates ("Use this") and the /make template picker.
// Two kinds:
//   funnel  = the angle (what the ad SAYS): 9 TOFU/MOFU/BOFU ideas from the homepage
//   layout  = the look (how the ad is BUILT): the 12 layouts in the /templates gallery
// A user can pick one of each, or none and describe their own idea.
// `direct` is the art direction handed to the image model. Write it like a senior designer's brief:
// specific composition, light and type, never "make a nice ad".
import { templates as funnelCopy, stages } from "@/lib/content";
import { introAds } from "@/lib/introAds";

export type Stage = "tofu" | "mofu" | "bofu";
export type Idea = {
  id: string;
  kind: "funnel" | "layout";
  name: string;
  stage?: Stage;
  example: string;      // the sample line shown on the card
  why: string;          // one line on why it works
  direct: string;       // art direction for the image model
  introId?: string;     // which gallery card previews it
};

const FUNNEL_DIRECT: Record<string, string> = {
  "Problem call-out": "Lead with the customer's problem in a short, punchy headline that names the pain; the product appears as the obvious fix. Slight tension in the scene (the problem visible or implied), resolved by the product.",
  "Us vs them": "Split composition: left side a generic, dull alternative (unbranded, desaturated), right side our real product looking clearly better. Clear 'vs' divider. Never show or name a real competitor brand.",
  "Founder note": "Warm, personal: a handwritten-style note card or paper with a short first-person line from the founder, the product beside it on a real surface. Soft daylight. Feels human, not corporate.",
  "Ingredient spotlight": "Product at centre with 3 thin callout lines pointing to small labelled ingredient/feature tags. Clean, scientific but friendly. Only use ingredients/features the user gave.",
  "Review, blown up": "One customer review quote set huge, as the hero typography, with quote marks; small product shot in a corner and a name/initial line under the quote. Only use a review the user provided; otherwise use the product's own promise as the quote without stars or fake names.",
  "How it works": "Three numbered steps in a row or vertical stack (1-2-3) with tiny visuals for each step and the product in step 1 or 3. Short verbs per step.",
  "Offer stack": "Big bold offer as the hero (e.g. BUY 2 GET 1), the product shown multiple times stacked or fanned to visualise the deal, a small urgency line. Loud, high contrast, Indian sale energy without clutter.",
  "COD trust": "Reassurance-led: product hero with a clean row of trust badges (COD available, easy returns, etc. ONLY those the user ticked). Calm, trustworthy palette, generous spacing.",
  "Price drop": "Price as the hero: old price struck through and new price large and bold next to the product. Nothing else competes with the price.",
};

const LAYOUT_DIRECT: Record<string, string> = {
  "product-hero": "Single product hero, centred or slightly off-centre, on a clean seamless backdrop in brand colours, soft studio light with a natural contact shadow, headline above, small CTA below. Premium and calm.",
  "sale-banner": "Huge sale typography filling most of the frame (the offer as the hero), product cut in at an angle overlapping the type, two-colour high contrast palette. Poster energy.",
  "diagonal-split": "Frame split by a bold diagonal into two brand colours; product breaking across the diagonal with motion; headline set along one side. Dynamic, sporty.",
  "lifestyle": "Real-life scene: the product in use or placed naturally in a believable Indian home/street/office setting with warm natural light; headline in a clean area of negative space. Photographic, not illustrated.",
  "ingredient-callout": "Product centred with 3 thin labelled callout lines to key features/ingredients, airy background, small headline at top.",
  "spec-grid": "Product on one side, a tidy grid of 3-4 big spec numbers with short labels on the other (only specs the user gave). Tech, precise, dark or light per brand.",
  "typography-only": "One giant word or very short line as the entire ad, set in a striking typeface in brand colours; product small or absent. Bold, gallery-poster feel.",
  "offer-stack": "Offer stacked in big blocks (e.g. BUY 2 / GET 1) with the product repeated to show the quantity; yellow-black or brand high-contrast; urgency strip at the bottom.",
  "minimal": "Lots of empty space, product small and elegant, one short line of text, muted brand palette, soft shadow. Quiet luxury.",
  "festive": "Indian festive mood (diyas, marigold, warm gold light, rangoli patterns) in brand colours around the product; celebratory but tasteful, not kitsch. Use only when it fits the season/offer.",
  "before-after": "Clean two-panel before/after split with clear labels; product shown as the bridge between them. Honest, no exaggerated claims.",
  "meme-style": "Internet-native meme layout: plain white background, bold black outlined text, a reaction-style sticker or emoji, Hinglish-friendly. Funny but on-brand; product clearly visible.",
};

export const ideas: Idea[] = [
  ...stages.flatMap((s) => funnelCopy[s.id].map((t) => ({
    id: "f-" + t.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    kind: "funnel" as const, name: t.name, stage: s.id, example: t.ad, why: t.why,
    direct: FUNNEL_DIRECT[t.name] || t.why,
  }))),
  ...introAds.map((a) => ({
    id: "l-" + a.layout, kind: "layout" as const,
    name: a.layout.replace(/-/g, " ").replace(/^\w/, (m) => m.toUpperCase()),
    example: a.headline, why: a.style, direct: LAYOUT_DIRECT[a.layout] || a.style, introId: a.id,
  })),
];

export const ideaById = (id?: string | null) => ideas.find((i) => i.id === id) || null;
export const stageName: Record<Stage, string> = { tofu: "TOFU · new people", mofu: "MOFU · thinking about it", bofu: "BOFU · ready to buy" };
