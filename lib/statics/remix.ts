// "Remix this template" (paid, being tested on /lab/remix): an image model redraws the template's own picture
// with the user's real product and no words at all. Code then draws the template's words, labels and logo on
// top in the template's own fonts (engine.ts, AdData.remix), so the words are always exact and editable.
import type { Spec, Layer } from "./engine";
import { PLATES } from "./plates";

const pct = (n: number) => Math.round(Math.max(0, Math.min(100, n)));
const WORDS = new Set(["txt", "list", "chat", "arc", "logo"]);

// Where the template's words sit, in plain words the image model can follow (kept free of the product)
function wordZones(sp: Spec): string[] {
  const out: string[] = [];
  for (const L of sp.L as Layer[]) {
    if (!WORDS.has(L.t)) continue;
    const [x, y, w, h] = L.b;
    const hh = h || ((L as { s?: number }).s || 4) * 2.2;
    out.push(`${pct(x)}–${pct(x + w)}% across, ${pct(y)}–${pct(y + hh)}% down`);
  }
  return out.slice(0, 8);
}

function productSpot(sp: Spec): string {
  const big = (sp.L as Layer[]).filter((l) => l.t === "pro" || l.t === "pho").sort((a, b) => b.b[2] * (b.b[3] || b.b[2]) - a.b[2] * (a.b[3] || a.b[2]))[0];
  const b = (sp.bg.startsWith("photo") ? sp.ps || big?.b : big?.b || sp.ps);
  if (!b) return "";
  return `${pct(b[0])}–${pct(b[0] + b[2])}% across and ${pct(b[1])}–${pct(b[1] + (b[3] || b[2]))}% down`;
}

export const remixUsesPlate = (sp: Spec) => !sp.bg.startsWith("photo") && PLATES.has(sp.id);

export function remixPrompt(sp: Spec, product: string, refs: number): string {
  const zones = wordZones(sp), spot = productSpot(sp);
  const photoLed = sp.bg.startsWith("photo");
  const prodImgs = refs > 1 ? `Images 2 to ${refs + 1}` : "Image 2";
  const keep = `${prodImgs} show the real product: ${product}. Show THIS exact product: same shape, proportions, colours, materials, printed artwork, buttons, screen and small details. Do not redesign, simplify or restyle it, and do not add or remove parts. Clear or see-through parts stay clear and glossy. If the photos show packaging or a box next to the product, leave the box out unless the original ad shows packaging.`;
  const noText = `NO TEXT ANYWHERE: no words, letters, numbers, logos, watermarks, badges, stickers, price tags, buttons or captions. The original ad's words are removed. Leave the areas where words will go as calm, simple background (same surface and light, nothing busy), and keep the product out of them${zones.length ? `: ${zones.join("; ")}` : ""}.`;
  if (photoLed) return `You are remaking a proven photo-led static ad for a new product.
Image 1 is the original ad: use it as the reference for composition, camera angle, crop, framing, depth of field, lighting, colour grade and mood. Never copy its product, brand or words.
${keep}
Make ONE photograph for the new ad, same aspect ratio as image 1:
- Keep the original's composition: where the subject sits, how much of the frame it fills (it should fill a similar amount, so the product is big and close), the camera height and angle, the background softness and the light direction.
- Put this product in the subject's place. Where the original shows something worn or held by a person, show this product in the same kind of real moment (held in a hand, on a desk, a bedside table or a shelf in a real room) at the same closeness, so it reads the same way.
- The product is the hero: sharp, in focus, true to its real colours, with real light, natural reflections on glossy surfaces and soft natural shadows where it touches the surface.
- Premium photography: clean, uncluttered, believable, like a high-end D2C brand's own shoot. No collage, frames, borders, split screens or extra products.
${noText}`;
  return `You are remaking a proven static ad for a new product.
Image 1 is ${remixUsesPlate(sp) ? "the original ad's empty background (its words and product already removed)" : "the original ad"}: keep its background exactly: same colours, gradients, textures, shapes, lines and graphic details, same layout.
${keep}
Make ONE finished picture for the new ad, same aspect ratio as image 1:
- Place this product ${spot ? `where the original's product sits (about ${spot})` : "where the original's product sits"}, at least as big as the original's product, as a real premium studio photo of it: lit to match the background, with a soft contact shadow under it and gentle reflections on glossy parts, so it looks photographed there, not pasted on.
- Keep every other part of the design as it is. No collage, frames or extra products.
${noText}`;
}

// What an image costs, in US dollars, from what the model reports it used (prices as of Dec 2026)
export const USD_INR = 86;
export const PRICE = {
  // OpenAI GPT Image 2.6 Sunburst: per 1M tokens
  openai: { text: 5, imageIn: 8, out: 30 },
  // Google Nano Banana 3: per image by size, plus input tokens per 1M
  gemini: { "1K": 0.0336, "2K": 0.0504, input: 1.5 },
  // Cloudflare FLUX.2 klein: free daily allowance, then about this much per image
  cloudflare: 0.002,
};

// FLUX.2 klein (Cloudflare) reads at most 2,000 characters, so its brief is short and in the order it matters
export function fluxPrompt(sp: Spec, product: string): string {
  const zones = wordZones(sp), spot = productSpot(sp), photoLed = sp.bg.startsWith("photo");
  const base = photoLed
    ? `Edit image 1 into a new premium product photo with the same camera angle, lighting, colour grade, depth of field and soft background. Replace its subject with the product from image 2. If image 1 shows clothing on a person, show the product on a real surface (a wooden desk or table in a softly lit room) instead.`
    : `Edit image 1: keep its background, colours, shapes and graphics exactly. Add the product from image 2 as a real studio photo, lit to match, with a soft contact shadow.`;
  const out = [
    base,
    `The product must match image 2 exactly: same outline, proportions, colours, materials, lid, screen, buttons and printed details. Do not redesign or simplify it. Leave out any box, packaging or text shown in image 2.`,
    spot ? `Place the product about ${spot} of the frame, large and sharp, fully inside that area.` : `The product is large and sharp.`,
    `No text, letters, numbers on signs, logos, badges or buttons anywhere.`,
    zones.length ? `Keep these areas empty, plain background only, with no part of the product in them: ${zones.join("; ")}.` : "",
  ].filter(Boolean).join("\n");
  return out.slice(0, 1990);
}

// Which templates the remix suits: a photo-led layout, or one product on a designed background. Not grids of
// several products (each would need its own product) and not layouts with no product at all (posters, chats).
export function canRemix(sp: Spec): boolean {
  const spots = (sp.L as Layer[]).filter((l) => l.t === "pro" || l.t === "pho");
  if (spots.length > 2) return false;
  if (sp.bg.startsWith("photo")) return true;
  return spots.some((l) => l.b[2] * (l.b[3] || l.b[2]) > 600);
}
