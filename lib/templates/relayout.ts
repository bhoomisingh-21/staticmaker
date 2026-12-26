// Prompt for re-laying out a finished AI ad at a new size (shared by the server route and the free browser engines)
export function relayoutPrompt(aspect: string) {
  const shape = aspect === "9:16" ? "a tall 9:16 story" : aspect === "4:5" ? "a 4:5 feed post" : "a square 1:1 post";
  return `Recreate this exact advertisement as ${shape}. It must look like the same ad, professionally re-laid-out for the new shape, not cropped and not padded.
KEEP EXACTLY: every word, number, price and strike-through price (same spelling and capitals), the logo, the product and its packaging, the colours, the fonts' look, badges, buttons and the overall style and scene.
CHANGE ONLY the arrangement: move and re-scale the headline, product, badges, price and button so they fill the new frame in a balanced way (for a tall frame give the product more room and stack the text; for a square tighten the spacing). The background scene continues naturally to the new edges.
Do not add or remove any text. Keep a margin around all text.`;
}
