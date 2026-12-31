// Which library layouts suit a product: read what the product is from its page (name + description),
// then score every coded layout by its tone tags. Free and instant (word rules, no AI).
// A devotional idol gets devotional, festive and premium layouts, never memes or jokes.
import type { Template } from "../templates/types";
import { codedTemplates } from "./coded";

export type Kind = "devotional" | "jewellery" | "beauty" | "food" | "fashion" | "tech" | "home" | "health" | "kids" | "pets" | "finance" | "fitness" | "general";

const WORDS: [Kind, RegExp][] = [
  ["devotional", /\b(surya|shree|shri|sri|dev|devi|prosperity|vastu|feng ?shui|yantra|pyrite|rudraksha|kuber|swastik|bhagwan|tulsi|diya|gomati|shankh|tortoise|om|mantra|gayatri|balaji|tirupati|vishnu|shreenath|jagannath|idol|murti|moorti|god|goddess|puja|pooja|aarti|mandir|temple|kirtimukh|nazar|evil eye|ganesh|ganesha|ganpati|lakshmi|laxmi|shiv|shiva|shivling|hanuman|krishna|radha|ram|sita|durga|kali|saraswati|buddha|om|rudraksha|yantra|vastu|feng ?shui|spiritual|divine|blessing|sacred|holy|diya|deepak|agarbatti|incense|dhoop|tulsi|mala|japa|gangajal|kumkum|sindoor|chandan|camphor|kapur|tourmaline|pyrite|gomti|shankh|kalash|bhakti|devotional|religious|prasad|navgraha|zodiac|crystal|tortoise|bhakshak)\b/i],
  ["jewellery", /\b(jewel|jewellery|jewelry|necklace|earring|ring|bangle|bracelet|pendant|chain|anklet|gold|silver|diamond|kundan|polki|mangalsutra)\b/i],
  ["beauty", /\b(serum|cream|moistur|face ?wash|cleanser|toner|sunscreen|spf|lipstick|lip|kajal|mascara|foundation|makeup|skin|skincare|hair ?oil|shampoo|conditioner|perfume|fragrance|deo|nail)\b/i],
  ["food", /\b(snack|chips|bar|protein|ghee|honey|tea|coffee|chai|masala|spice|pickle|achar|sweet|mithai|chocolate|cookie|biscuit|namkeen|dry ?fruit|nuts|makhana|juice|drink|milk|oil|atta|rice|dal|sauce|jam)\b/i],
  ["fashion", /\b(shirt|t-?shirt|tee|kurta|kurti|saree|sari|lehenga|dress|jeans|trouser|hoodie|jacket|shoe|sneaker|sandal|slipper|bag|wallet|belt|watch|sunglass|cap|socks)\b/i],
  ["tech", /\b(earbud|headphone|speaker|charger|cable|power ?bank|phone|smart ?watch|gadget|camera|laptop|tablet|keyboard|mouse|led|bluetooth|wireless)\b/i],
  ["home", /\b(decor|lamp|cushion|bedsheet|curtain|mattress|pillow|vase|frame|wall|kitchen|cookware|bottle|mug|planter|candle|rug|furniture|sofa|chair|table|storage)\b/i],
  ["health", /\b(supplement|vitamin|capsule|tablet|gummies|ayurved|herbal|immunity|digest|gut|probiotic|ashwagandha|shilajit|wellness|pain|relief)\b/i],
  ["kids", /\b(baby|kid|kids|child|children|toy|diaper|toddler|school)\b/i],
  ["pets", /\b(pet|dog|cat|puppy|kitten|treats)\b/i],
  ["finance", /\b(loan|card|credit|insurance|invest|bank|emi|upi)\b/i],
  ["fitness", /\b(gym|yoga|mat|dumbbell|workout|fitness|sport|running)\b/i],
];

// What the product is: the first strong match in its name, then in its description
export function readProduct(name = "", about = ""): Kind {
  for (const [k, re] of WORDS) if (re.test(name)) return k;
  for (const [k, re] of WORDS) if (re.test(about)) return k;
  return "general";
}

const PLAYFUL = ["playful", "witty", "pun", "meme", "relatable", "youth", "kids"];
const SERIOUS: Kind[] = ["devotional", "finance", "health"];
const LIKES: Record<Kind, string[]> = {
  devotional: ["devotional", "devotional-ok", "festive", "premium", "elegant", "heritage", "gift", "warm", "greeting", "vintage", "trust"],
  jewellery: ["jewellery", "premium", "elegant", "gift", "festive", "wedding", "offer"],
  beauty: ["beauty", "clean", "science", "ingredients", "routine", "proof", "range", "before-after"],
  food: ["food", "playful", "combo", "offer", "festive", "warm", "bold"],
  fashion: ["fashion", "bold", "sale", "launch", "seasonal", "editorial", "youth"],
  tech: ["tech", "features", "bold", "clean", "price", "launch"],
  home: ["home", "premium", "elegant", "clean", "gift", "warm", "editorial"],
  health: ["health", "science", "proof", "trust", "clean", "ingredients"],
  kids: ["kids", "playful", "warm", "trust", "offer"],
  pets: ["playful", "warm", "proof", "offer"],
  finance: ["finance", "trust", "offer", "cashback", "clean"],
  fitness: ["fitness", "bold", "proof", "features"],
  general: ["clean", "offer", "proof", "bold", "premium"],
};
const CAT: Partial<Record<Kind, string>> = { beauty: "Beauty & skincare", food: "Food & drink", fashion: "Fashion & accessories", tech: "Tech & gadgets", home: "Home & kitchen", health: "Health & supplements", finance: "Finance & banking", jewellery: "Fashion & accessories", pets: "Pets", fitness: "Fitness & gear" };

const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// Can this layout carry this product at all? Jokes and memes stay away from serious products.
export function suits(t: Template, kind: Kind) {
  const f = t.fit || [];
  if (SERIOUS.includes(kind) && f.some((x) => PLAYFUL.includes(x)) && !f.includes("devotional") && !f.includes("devotional-ok")) return false;
  if (kind === "devotional" && f.includes("finance")) return false;
  return true;
}

export function score(t: Template, kind: Kind) {
  const f = t.fit || [];
  let s = 0;
  for (const x of LIKES[kind]) if (f.includes(x)) s += 2;
  if (kind === "devotional" && f.includes("devotional")) s += 4;
  if (kind === "devotional" && f.includes("devotional-ok")) s += 3;
  if (CAT[kind] && t.cat === CAT[kind]) s += 2;
  if (!t.usesPhoto) s += 1; // works with just a product photo, no lifestyle shot needed
  // Layouts built around one festival or one language suit a few weeks or one region: suggested less often
  if (/father's day|mother's day|women's day|shivratri|mahashivratri|janmashtami|pongal|onam|lohri|sankranti|dussehra|dhanteras|bhai dooj|gudi|holi|chhath|durga|karwa|raksha|rakhi|eid|christmas|valentine|new year|bihu|ugadi|baisakhi|janmashtami|ganesh chaturthi|navratri|diwali|tamil|telugu|bengali|marathi|kannada|malayalam|gujarati/i.test(`${t.name} ${JSON.stringify((t as { fields?: unknown }).fields || "")}`)) s -= 7;
  // Layouts whose own words are claims for food, supplements or skincare ("40g protein", "all day energy",
  // "glowing skin") read wrong on a gadget, decor or jewellery, so they're suggested much less for those
  const words = Object.values(t.sample?.en || {}).join(" ");
  if (!["food", "health", "fitness", "beauty"].includes(kind) && CLAIMS.test(words)) s -= 8;
  if (kind !== "beauty" && SKIN.test(words)) s -= 4;
  return s;
}
const CLAIMS = /\b(protein|calories?|kcal|vegan|energy|gut|vitamins?|macros|sugar[- ]?free|keto|gluten|caffeine|focus|fibre|fiber|nutrition|immunity|digest\w*|bloat\w*|workout|clean label|made clean|feel good|fuel)\b/i;
const SKIN = /\b(skin|serum|glow|acne|hair ?fall|dandruff|pores|wrinkles?|spf)\b/i;

// The best layouts for this product: two to stop the scroll (TOFU), two to build belief (MOFU), two to sell (BOFU / festive)
export function bestFits(name: string, about = "", n = 6, skip: string[] = []): { kind: Kind; ids: string[] } {
  const kind = readProduct(name, about);
  const h = hash(name.toLowerCase());
  const names = new Set<string>();
  const ok = codedTemplates.filter((t) => suits(t, kind) && !skip.includes(t.id)).map((t) => ({ t, s: score(t, kind) + ((hash(t.id) ^ h) % 100) / 100 })).sort((a, b) => b.s - a.s)
    .filter((x) => { const k = x.t.name.toLowerCase(); if (names.has(k)) return false; names.add(k); return true; }); // two coded versions of one layout show once
  const per = Math.max(1, Math.round(n / 3));
  const take = (stages: string[]) => ok.filter((x) => stages.includes(x.t.libStage || x.t.stage)).slice(0, per).map((x) => x.t.id);
  const ids = [...take(["tofu"]), ...take(["mofu"]), ...take(["bofu", "festive"])];
  for (const x of ok) { if (ids.length >= n) break; if (!ids.includes(x.t.id)) ids.push(x.t.id); }
  return { kind, ids: ids.slice(0, n) };
}

export const KIND_LABEL: Record<Kind, string> = { devotional: "a devotional product", jewellery: "jewellery", beauty: "a beauty product", food: "food", fashion: "fashion", tech: "a gadget", home: "home decor", health: "a health product", kids: "a kids' product", pets: "a pet product", finance: "a finance product", fitness: "fitness gear", general: "your product" };
