// The 6 photoshoot directions for the mood board tool. Each board is ONE generated image: a 3×3 grid of nine
// photos of the person's real product, all shot in the same direction (like a photographer's moodboard).
export type Direction = { id: string; name: string; emoji: string; blurb: string; look: string };

export const DIRECTIONS: Direction[] = [
  { id: "studio", name: "Soft studio", emoji: "🤍", blurb: "Clean, calm, premium. Seamless paper, soft light.",
    look: "a clean premium studio: seamless paper backdrops in soft pastels, large soft diffused light, gentle shadows, minimal geometric props (plinths, acrylic blocks), lots of breathing room" },
  { id: "golden", name: "Golden hour", emoji: "🌅", blurb: "Warm sun, long shadows, natural textures.",
    look: "warm golden-hour sunlight: low sun through windows and leaves, long soft shadows, natural textures (linen, stone, wood, dried flowers), warm earthy palette" },
  { id: "festive", name: "Desi festive", emoji: "🪔", blurb: "Marigolds, diyas and brass. Made for sale season.",
    look: "an Indian festive look: marigold flowers, diyas, brass thalis, rangoli colours, silk fabric, warm candle glow, rich reds, golds and oranges" },
  { id: "luxe", name: "Dark luxe", emoji: "🖤", blurb: "Moody, dramatic, expensive-looking.",
    look: "dark luxury: deep charcoal and black surfaces, dramatic rim light and spotlights, glossy reflections, gold accents, smoke or water droplets, high contrast" },
  { id: "life", name: "Everyday life", emoji: "🏠", blurb: "Real Indian homes and hands. Feels like UGC.",
    look: "real everyday life in a modern Indian home: hands holding and using the product, kitchen counters, work desks, bathroom shelves, morning light, candid and natural, like real customers' photos" },
  { id: "pop", name: "Bold colour pop", emoji: "🍭", blurb: "Bright solid colours, hard flash, playful props.",
    look: "bold colour pop: saturated solid-colour backgrounds in two or three bright colours, hard direct flash, crisp graphic shadows, playful props, fun and loud" },
];

export function boardPrompt(product: string, look: string) {
  return `Create ONE square image: a professional photoshoot moodboard laid out as a 3×3 grid of nine square photos, separated by thin white gutters, with a thin white border.
Every one of the nine photos shows THIS EXACT product from the reference image${product ? ` (${product})` : ""}: same shape, colours, label and logo. Do not change, redesign or replace the product.
All nine photos share one art direction: ${look}.
Make the nine shots different from each other: 1) hero shot, front on; 2) three-quarter angle; 3) close-up of a detail or texture; 4) the product held in a hand; 5) flat lay from above with props; 6) the product in use, in context; 7) a group or arrangement with props; 8) a creative angle (low or reflection); 9) a wide scene with the product small.
Photorealistic, high-end commercial photography, consistent colour grade across the grid. No text, no captions, no watermarks; only the product's own label.`;
}
