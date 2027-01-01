import { CATEGORY_SCENES, type SceneKind } from "./shots";
// Ready-made photo scenes: tap one and the product photo is shot in it. Each is a full photographer's brief,
// written once, so results are consistent. `fits` = the product kinds (recipe ids) it suits best, to sort the list.
// `thumb` = what the example picture shows (made once, free, by Cloudflare: /api/scenes/<id>).

// `colors`: the colours they can pick for the scene's main surface; `{c}` in `ask` is replaced by the pick (the first is the default)
export type Scene = { id: string; name: string; group: string; ask: string; fits: string[]; thumb: string; tint: string; colors?: string[] };

export const SCENE_GROUPS = ["Fresh & clean", "Natural", "Indian & festive", "Luxury", "Studio", "Lifestyle", "Seasonal"];

const BASE: Scene[] = [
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
  { id: "dried-linen", name: "Dried flowers & linen", group: "Natural", fits: ["candles", "skincare", "fragrance", "decor", "stationery", "jewellery"], tint: "#ebe1d4", colors: ["natural oatmeal", "ivory", "sage green", "terracotta", "dusty rose", "charcoal"],
    ask: "Scene: dried flowers & linen. The product on crumpled {c} linen with a few dried flowers and pampas grass, soft window light, warm neutral tones, calm handmade mood",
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
  { id: "velvet-pearls", name: "Velvet & pearls", group: "Luxury", fits: ["jewellery", "watches", "fragrance", "makeup"], tint: "#5c2a35", colors: ["deep burgundy", "emerald green", "navy blue", "blush pink", "powder blue", "champagne", "black", "royal purple"],
    ask: "Scene: velvet & pearls. The product resting on {c} velvet with a few loose pearls, soft directional light that makes the velvet glow, rich shadows, elegant and opulent",
    thumb: "deep burgundy velvet fabric with a few loose pearls, soft directional light, elegant" },
  { id: "glass-plinth", name: "Glass plinth", group: "Luxury", fits: ["fragrance", "skincare", "electronics", "watches", "makeup"], tint: "#e4e7ec", colors: ["pale grey", "sky blue", "lilac", "blush", "mint", "warm sand"],
    ask: "Scene: glass plinth. The product on a clear acrylic or glass block with clean reflections and light refractions, a soft {c} gradient backdrop, minimal and modern, high-end studio light",
    thumb: "a clear glass block plinth with clean reflections and refractions on a soft grey gradient backdrop" },
  { id: "silk-waves", name: "Silk waves", group: "Luxury", fits: ["fragrance", "jewellery", "makeup", "skincare", "apparel"], tint: "#efd7cf", colors: ["ivory", "champagne gold", "blush pink", "sky blue", "emerald", "burgundy", "black", "lilac"],
    ask: "Scene: silk waves. The product resting on flowing {c} satin silk fabric in soft waves, gentle highlights along the folds, soft light, sensual and premium",
    thumb: "flowing blush satin silk fabric in soft waves with gentle highlights, soft light" },
  // ── Studio
  { id: "pastel-podium", name: "Pastel podium", group: "Studio", fits: ["skincare", "makeup", "kids", "electronics", "food", "supplements"], tint: "#f1dfe4", colors: ["pastel pink", "mint green", "baby blue", "lavender", "butter yellow", "peach", "sage green", "cream"],
    ask: "Scene: pastel podium. The product on a round {c} podium with one or two simple geometric shapes (an arch, a sphere) in matching {c} tones, soft even studio light, clean modern e-commerce look",
    thumb: "a round pastel pink podium with a pastel arch and sphere, soft even studio light, clean modern" },
  { id: "terracotta-arches", name: "Terracotta & arches", group: "Studio", fits: ["skincare", "decor", "candles", "fragrance", "food"], tint: "#e3b9a0", colors: ["terracotta", "sand beige", "olive green", "dusty pink", "sky blue", "white"],
    ask: "Scene: terracotta & arches. The product on a {c} plinth in front of a soft plaster arch, warm sun and a single hard shadow, earthy Mediterranean mood",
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

// ── More scenes (Dec 30)
const MORE: Scene[] = [
  // Luxury
  { id: "satin-drape", name: "Satin drape", group: "Luxury", fits: ["jewellery", "fragrance", "makeup", "skincare", "watches"], tint: "#e9d9cf", colors: ["champagne", "blush pink", "emerald", "midnight blue", "ruby red", "pearl white"],
    ask: "Scene: satin drape. The product standing on a softly draped {c} satin cloth that falls in deep elegant folds behind it, glossy highlights on the satin, soft key light from the side, rich and premium editorial still life",
    thumb: "a small bottle standing on softly draped champagne satin with deep elegant folds, glossy highlights, editorial light" },
  { id: "mirror-reflect", name: "Mirror reflection", group: "Luxury", fits: ["fragrance", "jewellery", "watches", "makeup", "electronics"], tint: "#cfd3d8",
    ask: "Scene: mirror reflection. The product standing on a polished mirror surface with a crisp, clean reflection below it, a smooth dark-to-light gradient backdrop, precise studio light, sleek and luxurious",
    thumb: "a small bottle on a polished mirror surface with a crisp reflection, dark-to-light gradient backdrop" },
  { id: "crystal-light", name: "Crystal light play", group: "Luxury", fits: ["fragrance", "jewellery", "skincare", "beverage"], tint: "#e6e2f0",
    ask: "Scene: crystal light play. The product on a pale stone surface with rainbow light refractions and sparkling caustics cast by a crystal prism just out of frame, airy bright light, magical and premium",
    thumb: "a small bottle on pale stone with rainbow prism light refractions and sparkling caustics" },
  { id: "gold-bokeh", name: "Champagne & gold bokeh", group: "Luxury", fits: ["fragrance", "jewellery", "beverage", "watches", "candles", "decor"], tint: "#3a2c1c",
    ask: "Scene: champagne & gold bokeh. The product on a dark glossy surface with warm golden bokeh lights glowing softly in the background, a celebratory evening mood, rich warm highlights on the product",
    thumb: "a small bottle on a dark glossy surface with warm golden bokeh lights in the background" },
  { id: "jewel-box", name: "Open jewellery box", group: "Luxury", fits: ["jewellery", "watches", "fragrance"], tint: "#4a2a32", colors: ["velvet red", "navy blue", "emerald green", "black", "ivory"],
    ask: "Scene: open jewellery box. The product presented in or beside an open {c} velvet-lined jewellery box on a dressing table, soft warm light, a gift-like premium feel",
    thumb: "an open red velvet-lined jewellery box on a dressing table, soft warm light" },
  // Studio
  { id: "terrazzo", name: "Terrazzo pedestal", group: "Studio", fits: ["skincare", "fragrance", "decor", "candles", "makeup", "electronics"], tint: "#ece4dc", colors: ["cream", "pink", "sage green", "grey", "terracotta"],
    ask: "Scene: terrazzo pedestal. The product on a round {c} terrazzo pedestal with small stone chips, a plain matching wall behind, soft daylight with a gentle shadow, modern design-store look",
    thumb: "a round cream terrazzo pedestal with stone chips in front of a plain wall, soft daylight" },
  { id: "arch-palm", name: "Arch & palm shadow", group: "Studio", fits: ["skincare", "fragrance", "haircare", "decor", "apparel", "footwear", "beverage"], tint: "#efe1d0", colors: ["warm beige", "soft pink", "sage green", "terracotta", "sky blue", "white"],
    ask: "Scene: arch & palm shadow. The product on a {c} plaster block in front of a {c} wall with a shallow arch, the hard shadow of palm leaves falling across the wall from warm afternoon sun, summery and stylish",
    thumb: "a beige plaster block in front of a beige wall with an arch, hard palm leaf shadows from warm sun" },
  { id: "glass-blocks", name: "Glass blocks", group: "Studio", fits: ["skincare", "fragrance", "electronics", "beverage", "makeup"], tint: "#dfe7ec",
    ask: "Scene: glass blocks. The product on and among stacked clear glass cubes with clean refractions and soft colour fringes, a pale seamless backdrop, crisp modern studio light",
    thumb: "a small bottle among stacked clear glass cubes with clean refractions on a pale backdrop" },
  { id: "paper-backdrop", name: "Colour paper backdrop", group: "Studio", fits: [], tint: "#f2d9c2", colors: ["peach", "butter yellow", "sky blue", "mint", "lilac", "coral", "olive", "black"],
    ask: "Scene: colour paper backdrop. The product on a seamless {c} paper backdrop that curves from floor to wall, one soft directional light and a clean soft shadow, bold minimal brand-campaign look",
    thumb: "a small bottle on a seamless peach paper backdrop curving from floor to wall, soft shadow" },
  { id: "spotlight", name: "Single spotlight", group: "Studio", fits: ["fragrance", "watches", "jewellery", "electronics", "devotional", "decor"], tint: "#2a2622", colors: ["charcoal", "deep blue", "maroon", "forest green", "black"],
    ask: "Scene: single spotlight. The product on a {c} surface lit by one round theatrical spotlight from above, the background falling into darkness, dramatic and focused hero shot",
    thumb: "a small bottle under one round theatrical spotlight on a charcoal surface, dark background" },
  { id: "two-tone", name: "Two-tone backdrop", group: "Studio", fits: [], tint: "#e8d7c9", colors: ["peach and cream", "blue and white", "pink and red", "green and beige", "black and gold"],
    ask: "Scene: two-tone backdrop. The product on a split {c} two-tone set, floor in one colour and wall in the other with a crisp horizon line, soft even studio light, graphic and bold",
    thumb: "a small bottle on a two-tone set, peach floor and cream wall with a crisp horizon line" },
  { id: "stone-stack", name: "Stacked stones", group: "Studio", fits: ["skincare", "candles", "decor", "fragrance", "supplements"], tint: "#d9d2c8",
    ask: "Scene: stacked stones. The product on a balanced stack of smooth flat grey stones against a warm neutral backdrop, soft daylight, calm spa mood",
    thumb: "a small bottle on a balanced stack of smooth grey stones, warm neutral backdrop, spa mood" },
  { id: "ribbed-glass", name: "Ribbed glass", group: "Studio", fits: ["skincare", "fragrance", "beverage", "electronics"], tint: "#dbe5e6",
    ask: "Scene: ribbed glass. The product in front of a ribbed glass panel that softly distorts coloured light behind it, a clean pale surface, soft highlights, fresh contemporary design look",
    thumb: "a small bottle in front of a ribbed glass panel softly distorting coloured light" },
  { id: "plaster-steps", name: "Plaster steps", group: "Studio", fits: ["skincare", "fragrance", "decor", "footwear", "candles"], tint: "#ead9c8", colors: ["sand", "blush", "white", "clay", "sage"],
    ask: "Scene: plaster steps. The product on soft {c} plaster steps with rounded edges, warm side light making long gentle shadows, architectural and calm",
    thumb: "soft sand-coloured plaster steps with rounded edges, warm side light and long shadows" },
  // Fresh & clean
  { id: "splash", name: "Water splash crown", group: "Fresh & clean", fits: ["skincare", "beverage", "haircare", "fragrance"], tint: "#cfe6f0",
    ask: "Scene: water splash crown. The product standing in shallow water with a crisp frozen splash crown and flying droplets around its base, bright clean backlight, high-speed photography, fresh and energetic",
    thumb: "a small bottle in shallow water with a frozen splash crown and flying droplets, bright backlight" },
  { id: "bubbles", name: "Underwater bubbles", group: "Fresh & clean", fits: ["skincare", "beverage", "haircare"], tint: "#9fd3e3",
    ask: "Scene: underwater bubbles. The product submerged in clear aqua water with streams of tiny bubbles rising around it, light rays from above, fresh and hydrating mood",
    thumb: "a small bottle submerged in clear aqua water with rising bubbles and light rays" },
  { id: "fruit-slices", name: "Fresh fruit slices", group: "Fresh & clean", fits: ["food", "beverage", "skincare", "supplements"], tint: "#f3e1c7", colors: ["orange", "lemon", "strawberry", "kiwi", "watermelon", "mango"],
    ask: "Scene: fresh fruit slices. The product on a bright surface surrounded by juicy fresh {c} slices with glistening droplets, bright natural light, fresh and appetising",
    thumb: "a small bottle surrounded by juicy orange slices with droplets, bright natural light" },
  { id: "mist", name: "Morning mist & dew", group: "Fresh & clean", fits: ["skincare", "fragrance", "haircare"], tint: "#dfe7e3",
    ask: "Scene: morning mist & dew. The product on a mossy stone with fine dew drops, soft morning mist drifting behind, cool gentle light, pure and natural",
    thumb: "a small bottle on a mossy stone with dew drops and soft morning mist" },
  // Natural
  { id: "wood-slice", name: "Wood slice & greenery", group: "Natural", fits: ["skincare", "food", "decor", "candles", "supplements", "devotional"], tint: "#d8c6ad",
    ask: "Scene: wood slice & greenery. The product on a round slice of natural wood with a few fresh green sprigs, soft daylight, warm organic and handmade feel",
    thumb: "a round slice of natural wood with fresh green sprigs, soft daylight" },
  { id: "dunes", name: "Sand dune shadows", group: "Natural", fits: ["fragrance", "skincare", "apparel", "footwear", "watches"], tint: "#e6c9a3",
    ask: "Scene: sand dune shadows. The product on smooth rippled sand dunes with long soft shadows from a low golden sun, warm desert tones, sculptural and premium",
    thumb: "smooth rippled sand dunes with long soft shadows from a low golden sun" },
  { id: "flower-bed", name: "Bed of flowers", group: "Natural", fits: ["fragrance", "skincare", "makeup", "jewellery", "candles"], tint: "#f1d7dc", colors: ["pink roses", "white jasmine", "red roses", "lavender", "marigold", "peonies"],
    ask: "Scene: bed of flowers. The product nestled in a lush bed of fresh {c}, soft natural light, romantic and abundant",
    thumb: "a small bottle nestled in a lush bed of fresh pink roses, soft natural light" },
  { id: "tropical", name: "Tropical leaves", group: "Natural", fits: ["beverage", "skincare", "fragrance", "food", "apparel"], tint: "#9bbf8a",
    ask: "Scene: tropical leaves. The product on a light surface framed by large glossy tropical leaves (monstera, palm), bright sunny light with leafy shadows, vibrant and fresh",
    thumb: "a small bottle framed by glossy monstera and palm leaves, bright sunny light" },
  // Indian & festive
  { id: "brass-urli", name: "Brass urli & marigold", group: "Indian & festive", fits: ["devotional", "decor", "candles", "food", "jewellery", "fragrance"], tint: "#e0a24a",
    ask: "Scene: brass urli & marigold. The product beside a polished brass urli bowl with floating marigold and rose petals on a carved wooden surface, warm diya glow, festive and auspicious",
    thumb: "a polished brass urli with floating marigold petals on carved wood, warm diya glow" },
  { id: "jharokha", name: "Jharokha window", group: "Indian & festive", fits: ["decor", "devotional", "jewellery", "apparel", "fragrance", "candles"], tint: "#c98f5c",
    ask: "Scene: jharokha window. The product on a sandstone ledge inside an ornate Rajasthani jharokha window, warm sunlight streaming through the carved lattice making patterned shadows, regal and heritage",
    thumb: "a sandstone ledge inside an ornate Rajasthani jharokha window with patterned lattice shadows" },
  { id: "kolam", name: "White kolam floor", group: "Indian & festive", fits: ["devotional", "decor", "food", "candles"], tint: "#c7613e",
    ask: "Scene: white kolam floor. The product on a red-oxide floor decorated with a fine white kolam pattern and a few jasmine flowers, soft morning light, South Indian festive mood",
    thumb: "a red-oxide floor with a fine white kolam pattern and jasmine flowers, soft morning light" },
  { id: "banana-leaf", name: "Banana leaf & jasmine", group: "Indian & festive", fits: ["food", "devotional", "skincare", "haircare"], tint: "#5e8c48",
    ask: "Scene: banana leaf & jasmine. The product on a fresh glossy banana leaf with strings of white jasmine and a few turmeric roots, natural light, traditional and pure",
    thumb: "a fresh glossy banana leaf with white jasmine strings and turmeric roots, natural light" },
  { id: "wedding-gift", name: "Wedding gift wrap", group: "Indian & festive", fits: ["jewellery", "decor", "fragrance", "food", "devotional", "apparel"], tint: "#b23a3a", colors: ["red and gold", "pink and gold", "ivory and gold", "green and gold"],
    ask: "Scene: wedding gift wrap. The product beside elegant {c} gift boxes with silk ribbons and a few rose petals, soft warm light, shaadi gifting mood",
    thumb: "elegant red and gold gift boxes with silk ribbons and rose petals, warm light" },
  // Lifestyle
  { id: "desk", name: "Work desk", group: "Lifestyle", fits: ["electronics", "stationery", "beverage", "watches", "bags"], tint: "#d7d2ca",
    ask: "Scene: work desk. The product on a clean modern wooden desk with a laptop, a notebook and a plant softly out of focus, bright window light, productive calm mood",
    thumb: "a clean modern wooden desk with a laptop, notebook and plant, bright window light" },
  { id: "living-shelf", name: "Living room shelf", group: "Lifestyle", fits: ["decor", "electronics", "candles", "devotional", "lighting"], tint: "#d9cbb8",
    ask: "Scene: living room shelf. The product on a styled wooden shelf in a bright living room with a few books, a small plant and a ceramic vase softly out of focus, warm daylight, homely and tasteful",
    thumb: "a styled wooden shelf with books, a small plant and a ceramic vase, warm daylight" },
  { id: "dressing-table", name: "Dressing table", group: "Lifestyle", fits: ["makeup", "jewellery", "fragrance", "skincare", "haircare"], tint: "#eadcd3",
    ask: "Scene: dressing table. The product on a dressing table with a round mirror, a few beauty pieces and fresh flowers softly out of focus, soft flattering light, everyday glam",
    thumb: "a dressing table with a round mirror, beauty pieces and fresh flowers, soft light" },
  { id: "picnic", name: "Picnic blanket", group: "Lifestyle", fits: ["food", "beverage", "kids", "bags", "electronics"], tint: "#e8cfa3",
    ask: "Scene: picnic blanket. The product on a checked picnic blanket in a sunny park with a basket and fresh fruit softly out of focus, golden afternoon light, happy weekend mood",
    thumb: "a checked picnic blanket in a sunny park with a basket and fruit, golden light" },
  { id: "gym", name: "Gym bench", group: "Lifestyle", fits: ["supplements", "beverage", "footwear", "apparel", "electronics"], tint: "#4d5156",
    ask: "Scene: gym bench. The product on a gym bench beside a towel and dumbbells, a modern gym softly out of focus, crisp energetic light",
    thumb: "a gym bench with a towel and dumbbells, modern gym out of focus, crisp light" },
  // Seasonal
  { id: "winter-knit", name: "Cosy winter knit", group: "Seasonal", fits: ["candles", "beverage", "skincare", "decor", "apparel"], tint: "#d8cfc4", colors: ["cream", "grey", "red", "camel", "sage"],
    ask: "Scene: cosy winter knit. The product on a chunky {c} knit blanket with a mug of cocoa and fairy lights softly out of focus, warm cosy evening light",
    thumb: "a chunky cream knit blanket with a mug of cocoa and fairy lights, warm cosy light" },
  { id: "christmas", name: "Christmas tree lights", group: "Seasonal", fits: [], tint: "#2f4a35",
    ask: "Scene: Christmas tree lights. The product on a wooden table in front of a softly glowing Christmas tree with warm bokeh lights, a few wrapped gifts and pine sprigs, festive and joyful",
    thumb: "a wooden table in front of a glowing Christmas tree with warm bokeh and wrapped gifts" },
];
// The category sets (from how GIVA, Hyphen, Astrotalk, Minico and Tyohar shoot their listing images), one tab each
export const CAT_GROUP: Record<SceneKind, string> = { jewellery: "Jewellery", beauty: "Beauty", clothes: "Clothes", electronics: "Gadgets", festive: "Festive & spiritual" };
export const CAT_GROUPS = Object.values(CAT_GROUP);
const CAT_FITS: Record<SceneKind, string[]> = { jewellery: ["jewellery", "watches"], beauty: ["skincare", "haircare", "makeup", "fragrance"], clothes: ["apparel", "footwear", "bags"], electronics: ["electronics", "lighting"], festive: ["devotional", "candles", "decor"] };
const CAT_EXAMPLE: Record<SceneKind, string> = { jewellery: "a delicate silver pendant necklace", beauty: "a pastel skincare tube", clothes: "a beige linen shirt", electronics: "a small white bluetooth speaker", festive: "a rudraksha bead bracelet" };
const CAT_TINT: Record<SceneKind, string> = { jewellery: "#efd9cf", beauty: "#f4dbe6", clothes: "#ebe3d6", electronics: "#d7e0ea", festive: "#d8b07a" };
const CATS: Scene[] = (Object.keys(CATEGORY_SCENES) as SceneKind[]).flatMap((k) => CATEGORY_SCENES[k].map((x, i) => ({
  id: `cat-${k}-${i + 1}`, name: x.label.replace(/^\S+\s/, ""), group: CAT_GROUP[k], fits: CAT_FITS[k], tint: CAT_TINT[k],
  ask: `Scene: ${x.label.replace(/^\S+\s/, "")}. ${x.ask}`,
  thumb: x.ask.replace(/^[A-Z][a-z]+ listing image:\s*/, "").replace(/\b(the product|the piece)\b/gi, CAT_EXAMPLE[k]),
})));
export const SCENES: Scene[] = [...CATS, ...BASE, ...MORE];

export const sceneById = (id: string) => SCENES.find((s) => s.id === id);
// Scenes that suit this kind of product first (category from the free product read, or guessed from its name)
export function scenesFor(category?: string): Scene[] {
  if (!category) return SCENES;
  return [...SCENES].sort((a, b) => Number(b.fits.includes(category)) - Number(a.fits.includes(category)));
}

// The scene's brief with their colour in it (the first colour when they didn't pick one)
export function sceneAsk(sc: Scene, color?: string): string {
  return sc.ask.replace(/\{c\}/g, color || sc.colors?.[0] || "");
}
// Two scenes mixed into one photo: the first one's set, with the second one's elements added
export function mixAsk(a: Scene, b: Scene, ca?: string, cb?: string): string {
  const strip = (x: string) => x.replace(/^Scene:[^.]*\.\s*/, "");
  return `Scene: ${a.name} mixed with ${b.name}. ${strip(sceneAsk(a, ca))} Blend in this second look as part of the same set: ${strip(sceneAsk(b, cb))} One believable photo, one light source, not a collage.`;
}
// An EMPTY scene for the cheap way: no product in it, a clear spot where the real cut-out will stand
export function backdropPrompt(scene: string): string {
  return `Professional product photography backdrop, photographed for an e-commerce hero image. ${scene.replace(/the product/gi, "an empty spot")}
IMPORTANT: there is NO product, bottle, box, device or object in the middle. Leave the lower-middle of the frame empty and in focus: a clear flat surface where a product will be placed later, about 40% of the width, sitting on the surface at about 70% of the height. Props stay at the edges and the back. No text, no logos, no people, no hands. Realistic photo, natural light, high detail.`;
}
