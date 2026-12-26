// How each kind of product looks its best in a photo: written once by us, used for every shoot (free).
// The free vision step works out which kind the uploaded product is; the paid image model then gets a short,
// exact brief instead of guessing. A lamp shows its light, a perfume shows its glass, a kurta shows its drape.

export type Recipe = {
  id: string;
  label: string;
  words: RegExp;      // matched on the product name / description when no vision model is available
  hero: string;       // how the product must be shown to look like what it is (its "on" state, its best side)
  settings: string[]; // settings that suit it (used when they didn't name one)
  light: string;
  props: string;
  avoid: string;      // the mistakes AI makes with this kind of product
};

export const RECIPES: Recipe[] = [
  { id: "lighting", label: "Lamps & lights", words: /\b(lamp|light|lighting|led|bulb|chandelier|pendant|sconce|lantern|fairy lights?|night ?light|luminaire|wall light|ceiling light|spotlight|downlight|strip light)\b/i,
    hero: "the light is SWITCHED ON: a warm visible glow from the source, light falling softly on the wall, table or ceiling around it, so it is instantly obvious it is a light. The fitting itself stays sharp and true to its real finish.",
    settings: ["a cosy, styled living room at dusk", "a calm bedroom side table in the evening", "a modern dining area with the light hanging above the table"],
    light: "low ambient evening light so the product's own glow is the star; a little fill so the fitting's shape and finish still read",
    props: "a few lived-in touches (a book, a plant, a throw) kept softer and darker than the lamp",
    avoid: "a switched-off, dull fitting; flat daylight that kills the glow; changing the shade shape, the arm, the base or the metal finish" },
  { id: "skincare", label: "Skincare", words: /\b(serum|cream|moisturi[sz]er|face ?wash|cleanser|toner|sunscreen|spf|lotion|face oil|mask|scrub|gel|lip balm|body butter|skincare|skin care)\b/i,
    hero: "the bottle, jar or tube upright, label facing the camera and fully readable, with a hint of the texture (a smear or a drop) beside it",
    settings: ["a clean bathroom vanity with soft morning light", "a pale stone or travertine plinth with water ripples", "a minimal pastel set with soft shadows"],
    light: "soft, clean, glowing light with gentle highlights on glass or plastic",
    props: "a few fresh, clean props: water drops, a leaf of a key ingredient, a smooth stone",
    avoid: "re-lettering or blurring the label; the wrong cap; greasy or murky textures" },
  { id: "haircare", label: "Hair care", words: /\b(hair ?oil|shampoo|conditioner|hair ?mask|hair serum|hair care|haircare|comb|hair)\b/i,
    hero: "the bottle upright with the label readable; a few drops of oil or a swirl of product showing how rich it is",
    settings: ["a bathroom shelf with soft light", "a natural setting with the key ingredients (amla, onion, hibiscus, curry leaves)", "a warm wooden surface"],
    light: "warm, glossy light that makes oil glow golden",
    props: "the real ingredients, a wooden comb, a small bowl",
    avoid: "re-lettering the label; cloudy or wrong-coloured oil" },
  { id: "makeup", label: "Makeup", words: /\b(lipstick|kajal|kohl|eyeliner|mascara|foundation|compact|blush|highlighter|eyeshadow|palette|nail ?(paint|polish)|makeup|make-up|concealer|primer)\b/i,
    hero: "the product open where that helps (lipstick bullet out, palette open, swatch beside it) so the shade is clear and true",
    settings: ["a glossy vanity with a mirror", "a bold single-colour backdrop that matches the shade", "a soft satin surface"],
    light: "beauty lighting: crisp, flattering, true colours",
    props: "a swatch of the shade, a brush, a small mirror",
    avoid: "changing the shade; fake or melted packaging" },
  { id: "fragrance", label: "Perfume & attar", words: /\b(perfume|parfum|eau de|edp|edt|attar|ittar|fragrance|deo|deodorant|body mist|cologne)\b/i,
    hero: "the glass bottle shining: light passing through the glass and the liquid, clean reflections, the cap and label exact",
    settings: ["a dark, moody set with a single glowing highlight", "on a stone with water and reflections", "surrounded by the notes (flowers, woods, citrus)"],
    light: "backlight and rim light through the glass, controlled reflections",
    props: "the fragrance notes, a silk fabric, water",
    avoid: "cloudy glass; wrong bottle shape or cap; extra bottles" },
  { id: "jewellery", label: "Jewellery", words: /\b(ring|necklace|earrings?|jhumka|bangles?|bracelet|pendant|chain|anklet|payal|mangalsutra|nose ?pin|jewell?e?ry|kundan|polki|silver|gold plated|diamond)\b/i,
    hero: "a close macro view where the metal shines and every stone sparkles, the design exactly as in the photo",
    settings: ["on dark velvet", "on a smooth stone with soft shadow", "worn on a model, close crop on the neck, ear or hand"],
    light: "small, sharp highlights for sparkle with soft fill; no blown-out metal",
    props: "a jewellery box, a silk cloth, a few petals",
    avoid: "adding or removing stones; changing the metal colour; warped chains" },
  { id: "watches", label: "Watches", words: /\b(watch|watches|smartwatch|chronograph|wristwatch)\b/i,
    hero: "the dial clear and sharp, hands at 10:10, the strap and case exact",
    settings: ["on a wrist", "on dark leather or stone", "a desk with a notebook and coffee"],
    light: "controlled studio light with a clean reflection on the glass",
    props: "leather, a notebook, cufflinks",
    avoid: "garbled numbers on the dial; changing the strap or case" },
  { id: "apparel", label: "Clothing", words: /\b(kurta|kurti|saree|sari|lehenga|dress|shirt|t-?shirt|tee|top|jeans|trousers|pants|shorts|hoodie|jacket|dupatta|salwar|co-?ord|blouse|sherwani|nightwear|innerwear|apparel|clothing)\b/i,
    hero: "the garment shown with its real drape and fit, on a model or a neat ghost mannequin, the fabric, print and colour exactly as in the photo",
    settings: ["on an Indian model in natural daylight", "a neat flat lay on a clean surface", "an outdoor street or garden with soft light"],
    light: "soft, even light that shows the fabric's texture",
    props: "simple matching accessories",
    avoid: "changing the print, embroidery, colour or neckline; extra pockets or buttons" },
  { id: "footwear", label: "Footwear", words: /\b(shoes?|sneakers?|sandals?|slippers?|heels|flats|juttis?|mojaris?|kolhapuris?|boots|loafers|chappals?|footwear)\b/i,
    hero: "the pair, one shoe at a three-quarter angle and one in profile, sole and stitching visible",
    settings: ["on a clean plinth with a hard shadow", "on a street or in a park", "worn, mid-step"],
    light: "crisp studio light that shows texture",
    props: "nothing that competes with the shoes",
    avoid: "mismatched pair; changing the sole or logo" },
  { id: "bags", label: "Bags & wallets", words: /\b(bag|handbag|tote|backpack|wallet|clutch|sling|purse|luggage|trolley|laptop bag)\b/i,
    hero: "the bag standing in shape (stuffed), hardware and stitching sharp, strap arranged neatly",
    settings: ["a clean plinth", "carried on a shoulder outdoors", "a café table"],
    light: "soft light with a highlight on leather or hardware", props: "a few items peeking out (sunglasses, a notebook)",
    avoid: "a collapsed shape; changing the hardware or logo" },
  { id: "food", label: "Food & snacks", words: /\b(snacks?|chips|namkeen|cookies?|biscuits?|chocolate|granola|muesli|cereal|makhana|nuts|dry fruits?|pickle|achar|chutney|sauce|ghee|honey|jam|spread|masala|spices?|tea|chai|coffee|food|bites|bar|millet)\b/i,
    hero: "the pack upright and readable, with the real food beside it, open and appetising",
    settings: ["a warm kitchen counter or dining table", "a rustic wooden surface with ingredients", "a bright single-colour backdrop with the food flying around"],
    light: "warm, appetising light with soft shadows",
    props: "the food itself in a bowl, its ingredients, a spoon",
    avoid: "re-lettering the pack; unreal or plastic-looking food" },
  { id: "beverage", label: "Drinks", words: /\b(juice|drink|beverage|soda|kombucha|water bottle|cold brew|energy drink|shake|lassi|coconut water|wine|beer)\b/i,
    hero: "the bottle or can cold and fresh: condensation drops, ice, a filled glass beside it",
    settings: ["splash with fruit on a bright backdrop", "a sunny picnic or café table", "on ice"],
    light: "backlight through the liquid, crisp highlights", props: "ice, fruit slices, a glass",
    avoid: "wrong liquid colour; garbled label" },
  { id: "supplements", label: "Supplements & wellness", words: /\b(supplement|protein|whey|capsules?|tablets?|gummies|vitamins?|collagen|ashwagandha|ayurved\w*|herbal|churna|kadha|wellness|multivitamin)\b/i,
    hero: "the jar or pouch upright, label readable, a few capsules, gummies or a scoop of powder beside it",
    settings: ["a clean kitchen counter in morning light", "a gym or yoga setting", "with the herbs it is made from"],
    light: "clean, bright, healthy light", props: "a glass of water, the herbs, a shaker",
    avoid: "re-lettering; making it look like medicine for a disease" },
  { id: "devotional", label: "Devotional & puja", words: /\b(idol|murti|puja|pooja|diya|agarbatti|incense|dhoop|havan|temple|god|ganesh|lakshmi|krishna|shiva|hanuman|rudraksha|kalash|thali|devotional|spiritual)\b/i,
    hero: "the item shown with respect, centred and calm, its details exact",
    settings: ["a calm puja room with a brass diya and marigolds", "a temple-inspired niche with warm light", "a clean festive set for Diwali"],
    light: "warm, soft temple light with a gentle glow", props: "a lit diya, marigolds, a brass plate",
    avoid: "anything disrespectful (on the floor, near shoes); changing the deity's features" },
  { id: "candles", label: "Candles & home fragrance", words: /\b(candle|diffuser|reed diffuser|room spray|wax melt|potpourri)\b/i,
    hero: "the candle LIT with a real flame and soft glow (or the diffuser with reeds in), the jar and label exact",
    settings: ["a cosy evening side table", "a bath-side setting", "a warm shelf with books"],
    light: "low, warm light so the flame glows", props: "a book, a throw, dried flowers",
    avoid: "an unlit candle; a flame in the wrong place" },
  { id: "decor", label: "Home decor", words: /\b(vase|planter|pot|wall art|frame|mirror|clock|cushion|rug|carpet|decor|showpiece|figurine|tray|basket|curtain|bedsheet|bedding|towel|throw|table runner)\b/i,
    hero: "the piece styled in a real room at the right size, its colour and texture exact",
    settings: ["a styled living room", "a sunny console table", "a calm bedroom"],
    light: "soft natural window light", props: "a few styling pieces that suit its style",
    avoid: "wrong scale; changing the pattern or colour" },
  { id: "kitchen", label: "Kitchenware", words: /\b(pan|kadai|kadhai|tawa|cooker|pressure cooker|cookware|utensils?|knife|bottle|flask|tiffin|lunch ?box|mug|cup|plate|bowl|cutlery|mixer|blender|grinder|kettle|kitchen)\b/i,
    hero: "the item in use or ready to use, its material (steel, copper, cast iron, ceramic) exact and believable",
    settings: ["a real Indian kitchen counter", "on the stove with food cooking", "a dining table setting"],
    light: "bright, natural kitchen light", props: "fresh ingredients, a cloth napkin",
    avoid: "wrong handle or lid; fake reflections" },
  { id: "electronics", label: "Gadgets & electronics", words: /\b(earbuds?|earphones?|headphones?|speaker|charger|power ?bank|cable|phone case|cover|smart|gadget|keyboard|mouse|trimmer|shaver|dryer|straightener|fan|camera|tws)\b/i,
    hero: "the device sharp and premium, screens or lights ON if it has them, ports and buttons exact",
    settings: ["a modern desk setup", "in hand on the go", "a dark tech set with a coloured rim light"],
    light: "crisp, controlled light with clean reflections", props: "a laptop, a phone, a coffee",
    avoid: "extra buttons or ports; garbled brand text" },
  { id: "kids", label: "Kids & toys", words: /\b(toy|toys|kids?|baby|infant|toddler|teether|rattle|puzzle|plush|soft toy|diaper|feeding bottle|educational)\b/i,
    hero: "bright, friendly and safe-looking, the item exact and in use", settings: ["a bright playroom", "a soft pastel set", "a family moment at home"],
    light: "bright, cheerful, soft light", props: "a few colourful blocks or books", avoid: "unsafe-looking setups; changing colours" },
  { id: "pet", label: "Pet products", words: /\b(pet|dog|cat|puppy|kitten|leash|collar|pet food|treats|litter)\b/i,
    hero: "a happy pet using it, the product exact and in frame", settings: ["a cosy home floor", "a park", "a clean studio with a pet"],
    light: "warm daylight", props: "a toy, a bowl", avoid: "hiding the product; odd-looking animals" },
  { id: "stationery", label: "Stationery & books", words: /\b(notebook|journal|diary|planner|pen|pencil|stationery|book|sticker|card|calendar|bookmark)\b/i,
    hero: "the item open or in use where that helps, cover and print exact", settings: ["a tidy desk flat lay", "a café table", "a cosy reading corner"],
    light: "soft window light", props: "a coffee, a plant, a pen", avoid: "garbled printed text; changing the cover" },
];

export const recipeById = (id: string) => RECIPES.find((r) => r.id === id);
// No vision model: guess from the words we have
export function matchRecipe(text: string): Recipe | undefined {
  const t = text.toLowerCase();
  let best: Recipe | undefined, n = 0;
  for (const r of RECIPES) { const c = (t.match(new RegExp(r.words.source, "gi")) || []).length; if (c > n) { n = c; best = r; } }
  return best;
}

// What the free vision step reads off the product photo
export type Facts = { category: string; what: string; keep: string; state: string };
export const factsPrompt = `Look at this product photo for an Indian D2C brand. Return:
- category: the best fit from [${RECIPES.map((r) => r.id).join(", ")}], or "other"
- what: what the product is, in under 10 words (e.g. "brass table lamp with a white fabric shade")
- keep: the details an image model must keep exactly, in under 30 words (shape, colours, materials, finish, printed words on it)
- state: how it should be shown to look its best, in under 15 words (e.g. "switched on, glowing warm", "lid open showing the cream", "lit candle")`;
export const factsSchema = {
  type: "OBJECT",
  properties: { category: { type: "STRING" }, what: { type: "STRING" }, keep: { type: "STRING" }, state: { type: "STRING" } },
  required: ["category", "what", "keep", "state"],
};
export function cleanFacts(x: unknown): Facts | null {
  const o = (x && typeof x === "object" ? x : null) as Record<string, unknown> | null;
  if (!o) return null;
  const s = (v: unknown, n: number) => { const t = String(v ?? "").trim(); return /^(none|null|n\/a|undefined|other)$/i.test(t) ? "" : t.slice(0, n); };
  const category = recipeById(String(o.category || "").toLowerCase()) ? String(o.category).toLowerCase() : "";
  const f = { category, what: s(o.what, 120), keep: s(o.keep, 260), state: s(o.state, 140) };
  return f.what || f.category ? f : null;
}

// The short block that goes into the photo brief and the image prompt
export function recipeBlock(r: Recipe | undefined, f: Facts | null, theyChoseSetting: boolean): string {
  const out: string[] = [];
  if (f?.what) out.push(`WHAT IT IS: ${f.what}.`);
  if (r || f?.state) out.push(`SHOW IT AT ITS BEST: ${[f?.state, r?.hero].filter(Boolean).join("; ")}`);
  if (f?.keep) out.push(`MUST STAY EXACT: ${f.keep}.`);
  if (r && !theyChoseSetting) out.push(`SETTINGS THAT SUIT IT (pick one): ${r.settings.join(" / ")}. Light: ${r.light}. Props: ${r.props}.`);
  if (r) out.push(`AVOID: ${r.avoid}.`);
  return out.join("\n");
}
