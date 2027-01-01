// Product photos (listing images, studio shots, lifestyle, flat lays…), like asking ChatGPT or Gemini.
// The person types a few words ("listing image, studio lighting, minimal props"); we turn that into a
// full photographer's brief, then ask the image model for ONE photo of their real product.
// Pure functions: used by the server route (/api/shot) and by the free Puter engines in the browser.

import { recipeBlock, recipeById, matchRecipe, type Facts } from "@/lib/photo/recipes";

export type ShotAspect = "1:1" | "4:5" | "9:16";
export type ShotPlan = {
  action: "shoot" | "edit" | "chat";
  reply: string;     // one short line back to the person
  brief: string;     // the full photographer's brief (what the image model follows)
  change: string;    // for edits: the one change, in plain words
  aspect: ShotAspect | "keep";
};

// Quick picks under the chat box. The prompt is what gets sent as if the person typed it.
export const SHOT_PRESETS: { label: string; ask: string }[] = [
  { label: "✨ Best setting for my product", ask: "Listing image in the setting that suits this product best: you choose the background, surface, props and mood from what the product is and how it's used" },
  { label: "🤍 Beige + minimal props", ask: "Listing image on a soft beige backdrop with minimal props" },
  { label: "🛒 Amazon listing (white)", ask: "Amazon listing image on a pure white background" },
  { label: "💡 Studio + minimal props", ask: "Studio lighting with minimal props" },
  { label: "🌿 Lifestyle", ask: "Lifestyle photo in a real Indian home, natural light" },
  { label: "📐 Flat lay", ask: "Top-down flat lay with a few matching props" },
  { label: "✋ In hand", ask: "Held in a hand, close up, soft daylight" },
  { label: "🎨 Colour backdrop", ask: "Bold single-colour backdrop in my brand colour, hard light and crisp shadow" },
  { label: "💧 Splash / ingredients", ask: "Product with its key ingredients and a fresh splash, high-speed studio shot" },
  { label: "🪔 Festive", ask: "Festive Diwali scene with diyas and marigolds, warm glow" },
  { label: "🛕 Puja room", ask: "Calm puja room setting: warm brass diya, a few marigolds, soft temple light, respectful and uncluttered" },
];

// Scene sets per kind of product, from how the brands that sell them shoot their listing images:
// jewellery like GIVA (draped over a blush plinth in warm sunlight, a light-grey packshot, satin, the gift box, worn at the
// collarbone), beauty like Hyphen and Marucha (the pack colour as a pastel backdrop on a round podium, its own texture
// swatched beside it, sheer iridescent fabric, its ingredients), clothes (worn by a model in daylight, a neutral flat
// lay, on a wooden hanger), gadgets like Minico (a warm desk, a colour-gradient studio, a bedside at night, water),
// and festive and spiritual items like Astrotalk and Tyohar (leaning on a smooth stone on white cloth with a lit brass
// diya, a blurred brass idol and marigolds, Diwali glow, temple wood). FLUX places the real product in each.
export type SceneKind = "jewellery" | "beauty" | "clothes" | "electronics" | "festive";
export const CATEGORY_SCENES: Record<SceneKind, { label: string; ask: string }[]> = {
  jewellery: [
    { label: "🌸 Blush plinth, sunlight", ask: "Jewellery listing image: the piece draped naturally over a smooth blush-nude round plinth on a matching blush surface, warm directional sunlight casting soft crisp shadows, minimal and elegant" },
    { label: "🤍 Light grey packshot", ask: "Clean jewellery packshot on a very light grey seamless background, soft even light, the whole piece visible and sharp" },
    { label: "🎀 Ivory satin", ask: "The piece laid on softly folded ivory satin, gentle window light, small natural sparkles on the stones" },
    { label: "🎁 In its gift box", ask: "The piece resting in an open premium jewellery gift box on a light surface, soft light, gifting mood" },
    { label: "👩 Worn at the collarbone", ask: "Worn by an Indian woman, close crop of the neck and collarbone, soft daylight, natural skin, the piece in sharp focus" },
  ],
  beauty: [
    { label: "🎨 Pastel podium", ask: "Beauty listing image: the product on a white round podium against a pastel backdrop in the product's own pack colour, bright clean light, soft shadow" },
    { label: "💧 With its texture", ask: "The product beside a swatch of its own texture (cream, gel or colour) on a matching colour surface, top light, clean and premium" },
    { label: "✨ Sheer & sparkle", ask: "The product on a glossy surface with sheer iridescent fabric behind it and soft sparkles of light, dreamy and premium" },
    { label: "🍃 With its ingredients", ask: "The product with a few of its real key ingredients arranged around it, fresh and natural, soft daylight" },
    { label: "🪞 On a vanity", ask: "The product on a tidy vanity in a bright Indian home, a mirror and a small plant softly blurred behind, morning light" },
  ],
  clothes: [
    { label: "🧍 On a model, daylight", ask: "Fashion listing image: worn by an Indian model in natural daylight against a plain warm off-white wall, full outfit visible, relaxed pose" },
    { label: "📐 Neutral flat lay", ask: "Neatly folded flat lay on a light linen or wooden surface with two simple matching accessories, top-down, soft daylight" },
    { label: "🪝 On a wooden hanger", ask: "Hanging on a wooden hanger against a warm off-white wall, soft side light and a gentle shadow, the fabric texture visible" },
    { label: "🌇 Street style", ask: "Worn by an Indian model walking on a calm city street at golden hour, softly blurred background" },
  ],
  electronics: [
    { label: "💡 Warm desk setup", ask: "Gadget listing image: the product on a modern wooden desk with a warm lamp glow and softly blurred plants behind, its lights or screen on" },
    { label: "🌈 Colour gradient studio", ask: "The product on a glossy reflective surface against a smooth colour-gradient backdrop that matches its colours, rim light, premium tech look" },
    { label: "🌙 Bedside at night", ask: "The product on a bedside table in a cosy bedroom at night, its own lights glowing, warm ambient light" },
    { label: "🌊 Water & waves", ask: "The product among dramatic splashing water and waves, high-speed studio shot, crisp and cool" },
    { label: "✋ In use", ask: "The product being used by a person, hands only, close up, natural light, in a real home" },
  ],
  festive: [
    { label: "🪔 Puja shelf, brass diya", ask: "Spiritual listing image: the product resting on white textured cloth, leaning on a smooth pale stone, a lit brass diya on one side, a softly blurred brass idol behind, a few marigold petals, warm brown backdrop, warm glow" },
    { label: "✨ Diwali glow", ask: "The product on a festive table with lit diyas, soft fairy-light bokeh, marigolds and the edge of a rangoli, warm Diwali glow" },
    { label: "🛕 Temple wood", ask: "The product on a carved dark wooden surface with brass temple bells and a thin curl of incense smoke, soft warm light, calm and respectful" },
    { label: "🎁 Festive gifting", ask: "The product with an elegant festive gift box and ribbon, warm light, celebratory gifting mood" },
    { label: "🤍 White marble & brass", ask: "The product on white marble with a single brass diya and a few rose petals, clean bright light, minimal and serene" },
  ],
};
const KIND_OF: Record<string, SceneKind> = { jewellery: "jewellery", watches: "jewellery", skincare: "beauty", haircare: "beauty", makeup: "beauty", fragrance: "beauty", apparel: "clothes", footwear: "clothes", bags: "clothes", electronics: "electronics", lighting: "electronics", devotional: "festive", candles: "festive" };
export function sceneKind(text: string): SceneKind | null {
  if (/\b(rudraksha|karungali|pyrite|yantra|idol|murti|puja|pooja|diya|spiritual|evil eye|nazar|tulsi|crystal|zodiac|vastu|laxmi|lakshmi|ganesh|ganpati|shiva|krishna|hanuman|durga|kirtimukh|gomati|agarbatti|incense|dhoop|rangoli|toran|diwali|rakhi|mandir|bhagwan)/i.test(text)) return "festive";
  const r = matchRecipe(text);
  return r ? KIND_OF[r.id] || null : null;
}
// The scene chips for this product: its own kind's scenes first, then the two that suit anything
export function presetsFor(text: string): { label: string; ask: string }[] {
  const k = sceneKind(text);
  return k ? [...CATEGORY_SCENES[k], SHOT_PRESETS[0], SHOT_PRESETS[2]] : SHOT_PRESETS;
}
export const ALL_PRESETS = [...SHOT_PRESETS, ...Object.values(CATEGORY_SCENES).flat()];

// Messages that are asking for a product PHOTO (no ad words), so any mode can hand them to the photo shoot
export const isPhotoAsk = (t: string) =>
  /\b(listing|catalog(ue)?|e-?com(merce)?|amazon|flipkart|myntra|meesho|nykaa|white (bg|background)|product (photo|shot|image|pic)s?|photo ?shoot|studio (shot|light|lighting|photo)|packshot|pack shot|flat ?lay|lifestyle (photo|shot|image)|hero (shot|image)|no text|without text|mockup)\b/i.test(t);

// ── what the short request means, without any AI (always works) ──
type Read = { kind: string; scene: string; light: string; props: string; camera: string };
export function readAsk(ask: string, brandColor = ""): Read {
  const a = ask.toLowerCase();
  const has = (re: RegExp) => re.test(a);
  const color = (a.match(/\b(white|black|beige|cream|pink|blush|red|maroon|orange|peach|yellow|mustard|green|sage|olive|mint|teal|blue|navy|sky blue|purple|lilac|lavender|grey|gray|brown|gold|silver)\b/) || [])[0];
  let r: Read;
  if (has(/listing|catalog|e-?com|amazon|flipkart|myntra|meesho|nykaa|white (bg|background)|packshot|pack shot/))
    r = { kind: "e-commerce listing packshot", scene: `seamless pure ${color && color !== "white" ? color : "white (#FFFFFF)"} background with no visible horizon, the product centred and filling about 80-85% of the frame`, light: "even, shadowless high-key studio lighting from large softboxes, a very soft natural contact shadow directly under the product", props: has(/prop/) ? "one or two tiny, neutral props kept well away from the product" : "no props at all", camera: "straight-on eye-level view, 100mm product lens at f/11, everything tack sharp" };
  else if (has(/flat ?lay|top[- ]?down|overhead|bird/))
    r = { kind: "top-down flat lay", scene: `a clean ${color || "soft neutral"} surface, arranged on a loose grid with balanced negative space`, light: "soft diffused window light from one side with gentle shadows", props: "a few small props that fit the product's use, neatly arranged around it", camera: "directly overhead, 50mm, everything in focus" };
  else if (has(/\bhand|holding|held|model|person|wearing|wrist|neck|face|skin/))
    r = { kind: "in-hand / on-model shot", scene: "a natural Indian hand or model with real skin texture, simple uncluttered background", light: "soft daylight with a gentle highlight on the product", props: "nothing else in frame", camera: "close-up, 85mm at f/2.8, focus on the product, background softly blurred" };
  else if (has(/splash|ingredient|fruit|water drop|droplet|liquid|levitat|float/))
    r = { kind: "high-speed ingredient / splash shot", scene: `a ${color || "clean gradient"} studio backdrop with the product's key ingredients and a frozen splash around it`, light: "crisp strobe lighting with rim lights that make the liquid sparkle", props: "real ingredients that match the product, never covering the label", camera: "eye-level, 100mm, 1/8000s freeze, product razor sharp" };
  else if (has(/lifestyle|home|kitchen|bathroom|bedroom|desk|office|cafe|café|outdoor|nature|beach|garden|street|gym|car|travel/))
    r = { kind: "lifestyle photo", scene: `a real, lived-in Indian setting that fits the request (${a.match(/kitchen|bathroom|bedroom|desk|office|cafe|café|outdoor|nature|beach|garden|street|gym|car|travel|home/)?.[0] || "home"}), tidy but natural`, light: "natural window or daylight, warm and believable", props: "a few everyday objects that tell the story, slightly out of focus", camera: "50mm at f/2, product sharp in the foreground, background softly blurred" };
  else if (has(/diwali|festive|festival|christmas|holi|rakhi|eid|wedding|gift/))
    r = { kind: "festive scene", scene: "a warm festive table setting that fits the occasion", light: "warm glow from diyas or fairy lights with soft bokeh", props: "a few festive props (marigolds, diyas, ribbon, gift box) kept behind or beside the product", camera: "eye-level, 85mm at f/2.2, product sharp" };
  else if (has(/colou?r|backdrop|bold|pop|vibrant|bright/))
    r = { kind: "bold colour-backdrop studio shot", scene: `a seamless ${color || brandColor || "bold"} paper backdrop and matching floor`, light: "a single hard key light that throws a crisp, graphic shadow", props: has(/no prop/) ? "no props" : "at most one simple geometric block or plinth", camera: "eye-level, 85mm, product sharp" };
  else
    r = { kind: "premium studio product shot", scene: `a clean ${color || "soft neutral"} seamless studio set with a subtle gradient, the product on a simple surface`, light: "professional softbox studio lighting: soft key light at 45°, gentle fill, a thin rim light to separate the edges, controlled reflections", props: "minimal: one or two simple, neutral props (a smooth stone, a sprig of green, a small plinth) that never cover the product", camera: "eye-level, 100mm product lens at f/8, product tack sharp" };
  if (has(/minimal prop|few prop|simple prop/)) r.props = "minimal: one or two small, neutral props that complement the product and never cover it";
  if (has(/no props?|without props?/)) r.props = "no props at all";
  if (has(/moody|dark|night|dramatic|luxury|premium/)) r.light += "; moody, low-key, with deep shadows and a glowing highlight on the product";
  if (has(/soft|airy|light and|pastel/)) r.light += "; bright, airy and soft";
  if (has(/golden hour|sunset|sunlight|sunny/)) r.light = "warm golden-hour sunlight with long soft shadows";
  return r;
}
export function localBrief(ask: string, brandColor = ""): string {
  const r = readAsk(ask, brandColor);
  return `${/^[aeiou]/i.test(r.kind) ? "An" : "A"} ${r.kind}. Setting: ${r.scene}. Lighting: ${r.light}. Props: ${r.props}. Camera: ${r.camera}.`;
}

// ── the AI reading (better than the rules above when a text model is available) ──
export function shotPlanPrompt(i: { ask: string; product: string; brand: string; about?: string; hasPhoto: boolean; prev?: string; brandColor?: string; facts?: Facts | null }): string {
  const know = recipeBlock(recipeFor(i.facts, `${i.product} ${i.facts?.what || ""} ${i.about || ""}`), i.facts || null, namesSetting(i.ask));
  return `You are a world-class commercial product photographer and retoucher. A small D2C brand owner typed a short request. Work out exactly what they mean and write the brief for ONE photograph of their real product. Most people type very little: fill in everything a top photographer would decide, but never go against what they said.

PRODUCT: ${i.product}${i.about ? ` (${i.about.slice(0, 240)})` : ""} by ${i.brand || "the brand"}${i.brandColor ? ` · brand colour ${i.brandColor}` : ""}
${know ? `WHAT WE KNOW ABOUT THIS KIND OF PRODUCT (use it, but their message wins):\n${know}\n` : ""}${i.prev ? `CURRENT PHOTO BRIEF: ${i.prev}\n` : "There is no photo yet.\n"}THEIR MESSAGE: """${i.ask}"""

Decide:
- action: "edit" if they want to change the current photo (e.g. "make the background pink", "remove the leaf", "more light", "closer"); "shoot" for a new photo or a different idea; "chat" only for a question that needs no image (then answer in reply).
- brief: 70-130 words, the full photographer's brief: type of shot, background/setting, surface, props (respect "minimal", "no props"), lighting setup, camera angle, lens and depth of field, mood and colour palette, where the product sits and how big. Follow their words literally first (e.g. "listing image" = pure white seamless background, product centred filling ~85% of the frame, no props, no text; "studio lighting" = softboxes, controlled reflections). For an edit, write the full brief of the NEW photo (old brief + the change).
- change: for an edit, the single change in a few words; else "".
- aspect: "1:1", "4:5" or "9:16" if they mention square / portrait / story / reel, "1:1" for a listing image on a new shoot, else "keep".
- reply: one short, friendly line saying what you're shooting (no questions).
Never put text, words, prices or logos into the brief unless they ask for them.
Return ONLY JSON with keys action, reply, brief, change, aspect.`;
}
export const shotPlanSchema = {
  type: "OBJECT",
  properties: { action: { type: "STRING" }, reply: { type: "STRING" }, brief: { type: "STRING" }, change: { type: "STRING" }, aspect: { type: "STRING" } },
  required: ["action", "reply", "brief", "change", "aspect"],
};
export function cleanShotPlan(x: unknown, ask: string, hasPrev: boolean, brandColor = ""): ShotPlan {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const s = (v: unknown, n: number) => { const t = String(v ?? "").trim(); return /^(none|null|n\/a|undefined)$/i.test(t) ? "" : t.slice(0, n); };
  let action = (["shoot", "edit", "chat"].includes(String(o.action)) ? o.action : "shoot") as ShotPlan["action"];
  if (action === "edit" && !hasPrev) action = "shoot";
  const aspect = (["1:1", "4:5", "9:16"].includes(String(o.aspect)) ? o.aspect : "keep") as ShotPlan["aspect"];
  return { action, reply: s(o.reply, 200), brief: s(o.brief, 1200) || localBrief(ask, brandColor), change: s(o.change, 200), aspect };
}
// No AI available: decide with simple rules
export function localShotPlan(ask: string, hasPrev: boolean, brandColor = ""): ShotPlan {
  const a = ask.toLowerCase();
  const edit = hasPrev && !isPhotoAsk(a) && /\b(make|change|remove|add|more|less|brighter|darker|bigger|smaller|closer|zoom|move|replace|instead|background|bg|colou?r|light|shadow|angle|without|keep)\b/.test(a);
  const aspect: ShotPlan["aspect"] = /\b(story|reel|9:16)\b/.test(a) ? "9:16" : /\b(portrait|4:5)\b/.test(a) ? "4:5" : /\b(square|1:1)\b/.test(a) || (!hasPrev && /listing|amazon|flipkart|catalog/.test(a)) ? "1:1" : "keep";
  return { action: edit ? "edit" : "shoot", reply: edit ? "Changing just that, keeping the rest." : "Setting up the shot…", brief: localBrief(ask, brandColor), change: edit ? ask : "", aspect };
}

// Did they name the setting themselves ("beige backdrop", "kitchen")? Then the category's suggested settings stay out.
export const namesSetting = (ask: string) => !/\b(best setting|suits? (it|this)|you choose|surprise)\b/i.test(ask) &&
  /\b(background|backdrop|bg|white|beige|studio|lifestyle|flat ?lay|top[- ]?down|kitchen|bathroom|bedroom|living room|desk|office|outdoor|garden|beach|festive|diwali|christmas|puja|temple|splash|in hand|hand|model|marble|wood|velvet|colou?r)\b/i.test(ask);
// The category recipe for this product: from the vision step, else guessed from its name and description
export function recipeFor(f: Facts | null | undefined, text: string) { return (f?.category && recipeById(f.category)) || matchRecipe(text); }

// ── what the image model gets ──
const PEOPLE = /\b(girl|woman|women|lady|man|men|boy|model|person|people|wear(s|ing)?|worn|on (her|his) (neck|wrist|hand|ear|finger)|hands?|holding|bride)\b/i;
export function shotImagePrompt(i: { ask: string; brief: string; product: string; brand: string; aspect: ShotAspect; edit: boolean; change?: string; refs?: number; facts?: Facts | null; about?: string; logoSpace?: string }): string {
  const know = i.edit ? "" : recipeBlock(recipeFor(i.facts, `${i.product} ${i.facts?.what || ""} ${i.about || ""}`), i.facts || null, namesSetting(i.ask));
  const head = i.edit
    ? `The FIRST image is the current photo. Make a new version with ONLY this change: "${i.change || i.ask}". Keep everything else identical: the product, its position and size, the camera angle, the light and the rest of the scene, unless the change itself needs more (a person wearing or holding it, a new setting): then build that properly around the same exact product. The other image(s) show the real product, for reference.`
    : i.refs && i.refs > 1
      ? `Create ONE high-end commercial product photograph. The ${i.refs} reference images are the real product(s): if they show the same product from different angles, use them together to get every detail right; if they show different products, put all of them together in the one shot, each exactly as photographed.`
      : `Create ONE high-end commercial product photograph of the product in the reference image.`;
  return `${head}

WHAT THEY ASKED FOR (follow it literally; it wins over anything below): "${i.ask}"

THE PRODUCT: ${i.product}${i.brand ? ` by ${i.brand}` : ""}. Use the exact product from the reference photo: identical shape, proportions, colours, materials, cap/lid, label layout, logo and every printed word, letter for letter. Do not redesign it, re-letter it, simplify the label or invent a new one. One of each product shown in the reference images, no extra copies unless they asked for more.

SHOT BRIEF: ${i.brief}${know ? `\n${know}` : ""}
FIT THE PRODUCT: look at what the product really is and who it's for, and make every choice fit it and its cultural use (a devotional frame or idol → a calm puja-room or temple-inspired setting; skincare → a clean bathroom or vanity; food → a kitchen or dining table; a gadget → a modern desk). Keep the product the hero: sharp, correctly sized for real life, placed naturally on the surface, never covered by props.

QUALITY: indistinguishable from a real photo by a top commercial studio. True-to-life materials (glass refracts, metal reflects, paper and fabric have texture), physically correct perspective, a real contact shadow where the product meets the surface, accurate reflections, the product in sharp focus with clean edges. Colour-accurate, high dynamic range, no over-smoothing, no plastic CGI shine, no warped or melted details.
${PEOPLE.test(`${i.ask} ${i.change || ""} ${i.brief}`) ? `PEOPLE: a real Indian model photographed by a fashion photographer, not a render: natural skin texture with visible pores and fine hair, real (not perfectly symmetrical) features, relaxed natural pose and expression, natural makeup, real hair with flyaways, true-to-life hands with five fingers. Lit with soft window light or a large softbox, shot on a full-frame camera with an 85mm lens, slight natural grain. The product is worn or held exactly as in real life, at its true size (a pendant sits at the collarbone, earrings at the lobe, a watch at the wrist bone), in sharp focus. No airbrushed plastic skin, no doll face, no glossy CGI look.
` : ""}${/\b(ai|fake|real|realistic|natural|authentic|genuine)\b/i.test(i.ask) ? "REALISM: it must look like a real camera photo, not AI: natural imperfections, real light fall-off, honest textures, no over-perfect symmetry.\n" : ""}FORMAT: ${i.aspect === "1:1" ? "square 1:1" : i.aspect === "4:5" ? "portrait 4:5" : "tall 9:16"}, the product well framed with breathing room.
${/\b(float|levitat|mid-air|hover)/i.test(`${i.ask} ${i.brief}`) ? "" : "GROUNDED: the product rests on a real surface with weight: its base touches the surface, with a soft dark contact shadow right under it and, on glossy surfaces (satin, marble, glass, water), a faint reflection. It must never float or look pasted in.\n"}LISTING LOOK: shoot it like the main image of a premium D2C product page. The product is the hero: big (about 60 to 70% of the frame width), centred or slightly off-centre, tack sharp. The scene behind it is softly out of focus (shallow depth of field, f/2), so it sets the mood without competing. Props stay behind or beside the product, never in front of it or covering it. Keep the frame minimal and uncluttered: a few props, not a busy set.\nNO ADDED BRANDING: never add a brand name, logo, word or sticker that is not printed on the real product; never write anything on the product's front panel, screen or body.
${i.logoSpace ? `LOGO: do NOT draw, write or copy any brand logo or brand name yourself, even though they asked for their logo: their real logo file is placed in the ${i.logoSpace} corner afterwards. Keep that corner (about 36% of the width, 14% of the height) as calm, plain background: frame the shot so the product, any person and any stand or mannequin stay clear of it. ` : ""}Do NOT add any text, captions, watermarks, extra logos, price tags, borders or graphics unless they asked for them. No duplicate products, no extra fingers, no distorted hands.`;
}

// FLUX klein takes at most 2,000 characters, so the long prompt above was cut before its styling and quality
// parts. This short one keeps what matters, first: the exact product, and a photographer's placement (where it
// sits, its angle, how it rests), never the catalogue pose of the reference photo pasted upright in the middle.
const JEWEL = /\b(pendant|necklace|chain|jewel|jewellery|jewelry|earring|ring|bracelet|bangle|anklet|mangalsutra|locket|charm|nose ?pin|brooch)s?\b/i;
export function fluxShotPrompt(i: { ask: string; brief: string; product: string; aspect: ShotAspect; facts?: Facts | null; about?: string; logoSpace?: string }): string {
  const what = `${i.product} ${i.facts?.what || ""}`;
  const jewel = JEWEL.test(what), people = PEOPLE.test(`${i.ask} ${i.brief}`), float = /\b(float|levitat|mid-air|hover|hang|hanging|dangl)/i.test(`${i.ask} ${i.brief}`);
  const parts = [
    `One premium commercial product photograph of the exact product in image 1 (${i.product}).`,
    `They asked for: "${i.ask.slice(0, 220)}". Follow it.`,
    `Scene: ${i.brief.slice(0, 520)}`,
    people ? `A real Indian model, natural skin and hands, wearing or holding the product at its true size.`
      : `Style it the way a top product photographer would for this scene: choose where it sits, its angle and how it rests on the surface (lying flat, leaning, tilted toward the camera, slightly off-centre) so it looks naturally placed there. Do NOT copy the pose or angle of image 1, and do not stand it straight up in the middle.`,
    jewel && !people && !float ? `It is jewellery: lay it on the surface at a gentle angle with the chain draped in soft, loose curves around it, the stone tilted to catch the light, with a tiny contact shadow under the metal.` : "",
    `The product must be exactly the one in image 1: the same outline and shape (every twist, curve and opening), the same number, size and arrangement of stones or parts, the same colours, metal, materials and printed words. Never simplify or redesign it. Show only the main product: leave out any box, packaging, card, tag or text from image 1.`,
    `Real photo look: true materials, soft natural light, a real contact shadow, shallow depth of field, the product tack sharp and well framed.`,
    i.logoSpace ? `Keep the ${i.logoSpace} corner plain and calm for a logo added later; draw no logo yourself.` : "",
    `No text, logos, watermarks or borders. ${i.aspect === "1:1" ? "Square." : i.aspect === "4:5" ? "Portrait 4:5." : "Tall 9:16."}`,
  ];
  return parts.filter(Boolean).join("\n").slice(0, 1990);
}
