// Ready-made photo scenes: tap one and the product photo is shot in it. Each is a full photographer's brief,
// written once, so results are consistent. `fits` = the product kinds (recipe ids) it suits best, to sort the list.
// `thumb` = what the example picture shows (made once, free, by Cloudflare: /api/scenes/<id>).

export type Scene = { id: string; name: string; group: string; ask: string; fits: string[]; thumb: string; tint: string };

export const SCENE_GROUPS = ["Fresh & clean", "Natural", "Indian & festive", "Luxury", "Studio", "Lifestyle"];

export const SCENES: Scene[] = [
  // ── Fresh & clean
  { id: "drops-flower", name: "Water drops & flower", group: "Fresh & clean", fits: ["skincare", "fragrance", "haircare", "beverage", "makeup"], tint: "#dfe9ee",
    ask: "Scene: water drops & flower. The product on a wet, glossy pale surface covered in fresh water droplets, one fresh flower (a lily or a rose that suits the product's colours) lying beside it, a few petals, soft diffused daylight from the side, clean dewy highlights, shallow depth of field, fresh and pure mood",
    thumb: "a small frosted glass bottle on a wet glossy pale surface covered in water droplets, a fresh pink lily beside it, soft daylight" },
  { id: "ripples", name: "Water ripples", group: "Fresh & clean", fits: ["skincare", "fragrance", "beverage", "haircare"], tint: "#d6e6ea",
    ask: "Scene: water ripples. The product standing in a few millimetres of clear, still water with gentle concentric ripples spreading from its base, caustic light patterns on the surface below, bright clean light, minimal, calm and fresh",
    thumb: "a small glass bottle standing in shallow clear water with gentle concentric ripples and caustic light patterns, bright clean light" },
  { id: "ice", name: "Ice & condensation", group: "Fresh & clean", fits: ["beverage", "skincare", "food"], tint: "#e3edf2",
    ask: "Scene: ice & condensation. The product ice-cold with fine condensation droplets, surrounded by clear ice cubes and crushed ice on a cool surface, crisp backlight making the ice glow, refreshing and cool",
    thumb: "a cold bottle covered in condensation surrounded by clear ice cubes and crushed ice, crisp backlight" },
  { id: "wet-stone", name: "Wet stone & leaves", group: "Fresh & clean", fits: ["skincare", "haircare", "supplements", "fragrance"], tint: "#d9e2d6",
    ask: "Scene: wet stone & leaves. The product on a smooth, wet dark grey river stone with a couple of fresh green leaves and water droplets, soft overcast light, calm spa mood, natural and clean",
    thumb: "a small jar on a smooth wet dark river stone with fresh green leaves and water droplets, soft light, spa mood" },
  // ── Natural
  { id: "moss-stone", name: "River stone & moss", group: "Natural", fits: ["skincare", "supplements", "candles", "decor", "fragrance"], tint: "#cfd8c3",
    ask: "Scene: river stone & moss. The product on stacked natural river stones with soft green moss and a little fern, dappled forest light, earthy and organic, rich natural textures",
    thumb: "a small bottle on stacked river stones with soft green moss and fern, dappled forest light" },
  { id: "sand-shells", name: "Sand & shells", group: "Natural", fits: ["skincare", "fragrance", "jewellery", "footwear", "beverage"], tint: "#efe3cf",
    ask: "Scene: sand & shells. The product on smooth beige sand with a few sea shells and gentle sand ripples, warm sunlight with soft long shadows, summery beach mood",
    thumb: "a small bottle on smooth beige sand with sea shells and sand ripples, warm sunlight, long soft shadows" },
  { id: "dried-linen", name: "Dried flowers & linen", group: "Natural", fits: ["candles", "skincare", "fragrance", "decor", "stationery", "jewellery"], tint: "#ebe1d4",
    ask: "Scene: dried flowers & linen. The product on crumpled natural linen with a few dried flowers and pampas grass, soft window light, warm neutral tones, calm handmade mood",
    thumb: "a small jar on crumpled natural linen with dried flowers and pampas grass, soft window light, warm neutral tones" },
  { id: "leaf-shadows", name: "Sunlight through leaves", group: "Natural", fits: ["skincare", "beverage", "fragrance", "decor", "supplements", "food"], tint: "#efe8d2",
    ask: "Scene: sunlight through leaves. The product on a plain warm-white surface with crisp, dappled palm-leaf shadows falling across it from strong morning sunlight, minimal, summery and airy",
    thumb: "a small bottle on a warm white surface with crisp palm leaf shadows from strong morning sunlight" },
  // ── Indian & festive
  { id: "diya-marigold", name: "Diya & marigold puja", group: "Indian & festive", fits: ["devotional", "candles", "food", "jewellery", "fragrance", "decor"], tint: "#f0d9b0",
    ask: "Scene: diya & marigold puja. A calm puja setting: the product placed respectfully on a brass plate or a red cloth, a lit brass diya with a real flame beside it, fresh orange and yellow marigolds, a little kumkum and rice, warm golden temple light, soft background bokeh, respectful and uncluttered",
    thumb: "a calm puja setup with a lit brass diya, orange marigolds and a brass plate on red cloth, warm golden light" },
  { id: "brass-rangoli", name: "Brass thali & rangoli", group: "Indian & festive", fits: ["devotional", "food", "jewellery", "decor", "candles"], tint: "#f2d6b9",
    ask: "Scene: brass thali & rangoli. The product on a polished brass thali on the floor, a colourful rangoli pattern around it, a few diyas and flower petals, top-down or high angle, warm festive light, celebratory Indian mood",
    thumb: "top-down view of a polished brass thali on a colourful rangoli with diyas and flower petals, warm light" },
  { id: "temple-niche", name: "Temple niche", group: "Indian & festive", fits: ["devotional", "jewellery", "fragrance", "decor"], tint: "#e6cba6",
    ask: "Scene: temple niche. The product in a carved stone temple-style niche, warm light from a diya below, a hint of incense smoke, a garland of jasmine, deep warm shadows, sacred and serene",
    thumb: "a carved stone temple niche with a small diya glowing below, incense smoke, jasmine garland, warm shadows" },
  { id: "diwali-bokeh", name: "Diwali lights", group: "Indian & festive", fits: ["food", "jewellery", "candles", "decor", "fragrance", "makeup", "electronics", "kids"], tint: "#3b2a1c",
    ask: "Scene: Diwali lights. The product in the foreground, sharp, with warm golden fairy-light bokeh and a few lit diyas softly out of focus behind it, rich dark warm background, festive gifting mood",
    thumb: "warm golden fairy light bokeh and lit diyas out of focus on a dark warm background, festive" },
  { id: "holi", name: "Holi colours", group: "Indian & festive", fits: ["makeup", "beverage", "food", "apparel", "kids", "skincare"], tint: "#f1c6d8",
    ask: "Scene: Holi colours. The product sharp in the centre with bursts of bright pink, yellow, green and blue gulal powder floating around it frozen mid-air, clean light background, joyful and energetic, the product itself clean",
    thumb: "bursts of bright pink yellow green and blue holi powder frozen mid-air on a light background, joyful" },
  { id: "rakhi", name: "Rakhi & sweets", group: "Indian & festive", fits: ["food", "jewellery", "kids", "decor", "stationery"], tint: "#f3dcc2",
    ask: "Scene: rakhi & sweets. The product on a festive table with a decorative rakhi, a small plate of Indian sweets, a roli-chawal thali and a few petals, soft warm daylight, sibling-gifting mood",
    thumb: "a festive table with a decorative rakhi, a plate of Indian sweets, a small thali and petals, warm daylight" },
  // ── Luxury
  { id: "black-marble", name: "Black marble & gold", group: "Luxury", fits: ["jewellery", "watches", "fragrance", "skincare", "electronics"], tint: "#2a2a2a",
    ask: "Scene: black marble & gold. The product on polished black marble with fine gold veins, a thin gold accent piece, dramatic low-key lighting with a single sharp highlight and a soft reflection, luxurious and premium",
    thumb: "polished black marble with gold veins, dramatic low-key light, a single sharp highlight, luxurious" },
  { id: "velvet-pearls", name: "Velvet & pearls", group: "Luxury", fits: ["jewellery", "watches", "fragrance", "makeup"], tint: "#5c2a35",
    ask: "Scene: velvet & pearls. The product resting on deep burgundy velvet with a few loose pearls, soft directional light that makes the velvet glow, rich shadows, elegant and opulent",
    thumb: "deep burgundy velvet fabric with a few loose pearls, soft directional light, elegant" },
  { id: "glass-plinth", name: "Glass plinth", group: "Luxury", fits: ["fragrance", "skincare", "electronics", "watches", "makeup"], tint: "#e4e7ec",
    ask: "Scene: glass plinth. The product on a clear acrylic or glass block with clean reflections and light refractions, a soft gradient backdrop, minimal and modern, high-end studio light",
    thumb: "a clear glass block plinth with clean reflections and refractions on a soft grey gradient backdrop" },
  { id: "silk-waves", name: "Silk waves", group: "Luxury", fits: ["fragrance", "jewellery", "makeup", "skincare", "apparel"], tint: "#efd7cf",
    ask: "Scene: silk waves. The product resting on flowing satin silk fabric in soft waves (a colour that matches the product), gentle highlights along the folds, soft light, sensual and premium",
    thumb: "flowing blush satin silk fabric in soft waves with gentle highlights, soft light" },
  // ── Studio
  { id: "pastel-podium", name: "Pastel podium", group: "Studio", fits: ["skincare", "makeup", "kids", "electronics", "food", "supplements"], tint: "#f1dfe4",
    ask: "Scene: pastel podium. The product on a round pastel podium with one or two simple geometric shapes (an arch, a sphere) in matching pastel tones, soft even studio light, clean modern e-commerce look",
    thumb: "a round pastel pink podium with a pastel arch and sphere, soft even studio light, clean modern" },
  { id: "terracotta-arches", name: "Terracotta & arches", group: "Studio", fits: ["skincare", "decor", "candles", "fragrance", "food"], tint: "#e3b9a0",
    ask: "Scene: terracotta & arches. The product on a terracotta-coloured plinth in front of a soft plaster arch, warm sun and a single hard shadow, earthy Mediterranean mood",
    thumb: "a terracotta plinth in front of a soft plaster arch, warm sunlight with a hard shadow, earthy" },
  { id: "floating", name: "Floating", group: "Studio", fits: ["footwear", "electronics", "bags", "food", "beverage", "skincare", "kids"], tint: "#e6e9ef",
    ask: "Scene: floating. The product floating in mid-air at a dynamic slight angle above a clean single-colour surface, a soft shadow on the ground below it, crisp studio light, playful and modern",
    thumb: "a sneaker floating in mid air above a clean pale blue surface with a soft shadow below, crisp studio light" },
  { id: "white-listing", name: "Pure white listing", group: "Studio", fits: [], tint: "#f7f7f7",
    ask: "Scene: pure white listing. Amazon / Flipkart style listing image: pure white seamless background (#FFFFFF), the product centred filling about 85% of the frame, a soft natural contact shadow, no props, no text, true colours",
    thumb: "a small product bottle on a pure white seamless background with a soft contact shadow, e-commerce listing" },
  // ── Lifestyle
  { id: "vanity", name: "Bathroom vanity", group: "Lifestyle", fits: ["skincare", "haircare", "makeup", "fragrance"], tint: "#e9e6e0",
    ask: "Scene: bathroom vanity. The product on a clean marble bathroom vanity next to a basin, a folded towel and a small plant softly out of focus, bright morning window light, real-home everyday mood",
    thumb: "a clean marble bathroom vanity with a basin, folded towel and small plant, bright morning window light" },
  { id: "kitchen", name: "Kitchen counter", group: "Lifestyle", fits: ["food", "kitchen", "beverage", "supplements"], tint: "#ece3d6",
    ask: "Scene: kitchen counter. The product on a real Indian home kitchen counter with a few fresh ingredients and a wooden board softly out of focus, warm natural daylight, homely and honest",
    thumb: "a real Indian home kitchen counter with fresh ingredients and a wooden board, warm natural daylight" },
  { id: "cafe", name: "Café table", group: "Lifestyle", fits: ["beverage", "food", "stationery", "electronics", "bags", "watches"], tint: "#dccbb8",
    ask: "Scene: café table. The product on a small round café table with a cup of coffee and a notebook softly out of focus, warm window light, relaxed urban lifestyle mood",
    thumb: "a small round cafe table with a cup of coffee and a notebook, warm window light, cosy" },
  { id: "bedside-night", name: "Bedside at night", group: "Lifestyle", fits: ["lighting", "candles", "skincare", "decor", "electronics", "stationery"], tint: "#3a3027",
    ask: "Scene: bedside at night. The product on a wooden bedside table in a cosy bedroom at night, a warm lamp or candle glow, soft bedding out of focus, intimate calm evening mood",
    thumb: "a wooden bedside table in a cosy bedroom at night with a warm lamp glow and soft bedding" },
];

export const sceneById = (id: string) => SCENES.find((s) => s.id === id);
// Scenes that suit this kind of product first (category from the free product read, or guessed from its name)
export function scenesFor(category?: string): Scene[] {
  if (!category) return SCENES;
  return [...SCENES].sort((a, b) => Number(b.fits.includes(category)) - Number(a.fits.includes(category)));
}
