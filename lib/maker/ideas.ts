// Ad ideas for a product, shown as soon as the product arrives on /make so people pick instead of prompting.
// quickIdeas() = instant, built-in picks; /api/ideas = researched ones (what competitors run, what's booming).
import { codedTemplates, templateById, type Stage, type Template } from "@/lib/templates";

export type Idea = {
  tplId: string;      // the format to make it in
  title: string;      // short name of the idea, e.g. "The 4pm confession"
  angle: string;      // what the ad says, in one line
  hook: string;       // the headline, ready to use
  why: string;        // why it works (evidence when researched)
  seen?: string;      // where it was seen: a brand, an Ad Library note or a trend source
  stage: Stage;
  usesPrice?: boolean; // the idea is about the price or the offer
};
export type IdeaResearch = { ideas: Idea[]; trend: string; rivals: string[]; sources: { title: string; url: string }[]; offline?: boolean };

// Instant picks: formats that are copied across D2C right now, one per funnel stage, plus the offer if there is one
export function quickIdeas(p: { name?: string; price?: number | null; was?: number | null }): Idea[] {
  const n = p.name || "your product";
  const list: Idea[] = [
    { tplId: "notes-app", title: "The notes-app confession", angle: "A personal note that admits a small, real problem the product fixes", hook: `Things I stopped doing after ${n}`, why: "Notes-app statics are one of the most copied static formats across D2C: they read like a friend, not an ad.", stage: "tofu" },
    { tplId: "whatsapp-chat", title: "Friend's WhatsApp", angle: "A friend asks where you got it; the reply sells it", hook: "Wait, where did you get this?", why: "Chat screenshots stop the scroll because people read them before they realise it's an ad.", stage: "mofu" },
    { tplId: "us-vs-them", title: "Us vs the usual", angle: "A clear table: what you get vs what most brands give", hook: `${n} vs the usual`, why: "Comparison tables are a top performer for products people compare before buying.", stage: "mofu" },
    { tplId: "ig-comments", title: "The comment section", angle: "Real-sounding buyer comments do the selling", hook: "The comments said it better than we could", why: "Social proof formats keep running for months in fashion, food and beauty.", stage: "mofu" },
  ];
  if (p.was && p.price && p.was > p.price) list.splice(1, 0, { tplId: "price-drop", title: "The price drop", angle: "Lead with the real discount", hook: "This price won't last", why: "When there's a real discount, saying it plainly beats any clever line.", stage: "bofu", usesPrice: true });
  // real ads from the library that suit almost any product, so there are always 12 to pick from while the research runs
  const real = ["s077", "s009", "s098", "s062", "s031", "s063", "s094", "s043", "s051", "c33", "s012", "w30"];
  for (const id of real) { const t = templateById("lib-" + id); if (t && !list.some((x) => x.tplId === t.id)) list.push({ tplId: t.id, title: t.name, angle: t.name, hook: "", why: t.why || "", seen: "", stage: t.stage, usesPrice: false }); }
  list.splice(0, list.length, ...list.filter((x) => x.tplId.startsWith("lib-")), ...list.filter((x) => !x.tplId.startsWith("lib-")));
  return list.filter((i) => templateById(i.tplId)).slice(0, 12);
}

// "Show 12 more" with no research: 12 real ads from the library they haven't seen, one per ad style, a different angle each round
export function moreIdeas(seen: string[], round = 1): Idea[] {
  const ANGLES = [["offer", "urgency", "bundle", "gift", "bogo", "price-reframe"], ["review", "screenshot", "authority", "stat"], ["screenshot", "lofi", "handwritten", "meme"], ["festive", "gift", "bundle"], ["product", "callouts", "us-vs-them", "before-after"]];
  const want = ANGLES[(round - 1) % ANGLES.length];
  const pool = codedTemplates.filter((t) => !seen.includes(t.id)) as (Template & { fam?: string[] })[];
  const ranked = [...pool].sort((a, b) => Number((b.fam || []).some((f) => want.includes(f))) - Number((a.fam || []).some((f) => want.includes(f))));
  const out: Idea[] = [], names = new Set<string>();
  for (const t of ranked) { if (names.has(t.name)) continue; names.add(t.name); out.push({ tplId: t.id, title: t.name, angle: t.name, hook: "", why: t.why || "", seen: "", stage: t.stage, usesPrice: false }); if (out.length === 12) break; }
  return out;
}

// A live ad from Meta's Ad Library (see /api/competitors): the brand running it and how many days it has run
export type CompAd = { id: string; brand: string; img: string; days: number; active: boolean; title: string; text: string; url: string; domain: string };

// No live ads (no Apify key, or nothing found): proven formats from the library, the product's own category first
// (ads brands in that category ran), then formats that work for any product. Never called competitors.
// What each library ad is for, tagged by looking at every one (lib/statics/library.json "tags"): the kind of product
// it shows (jewellery, fashion, beauty, health, food, home, tech, kids, pets), "any" for a format that works for any
// product (reviews, offers, chats, posters), "festive" for one that only suits its season.
export const PRODUCT_KINDS = ["jewellery", "fashion", "beauty", "health", "food", "home", "tech", "kids", "pets"] as const;
export type ProductKind = (typeof PRODUCT_KINDS)[number];
const KIND_LABEL: Record<string, string> = { jewellery: "jewellery", fashion: "fashion", beauty: "beauty", health: "health", food: "food", home: "home", tech: "gadgets", kids: "kids & baby", pets: "pets" };
// The kind of product from its name and description, by words (the server's AI check is asked only when none match)
const KIND_RE: [ProductKind, RegExp][] = [
  ["kids", /\b(baby|babies|infant|newborn|toddler|kids?|child(ren)?|toy|toys|plush|soft toy|teddy|stuffed|doll|lullaby|nursery|diaper|rattle|teether|stroller|crib)\b/i],
  ["pets", /\b(pet|pets|dog|dogs|puppy|cat|cats|kitten|kibble|leash|collar|chew)\b/i],
  ["jewellery", /\b(jewell?ery|necklace|bracelet|bangle|ring|rings|earring|earrings|pendant|anklet|chain|mangalsutra|nose ?pin|stud|studs|charm|silver|gold|diamond|925)\b/i],
  ["beauty", /\b(serum|cream|moisturi[sz]er|sunscreen|spf|lipstick|lip|kajal|mascara|foundation|skin|skincare|face ?wash|cleanser|toner|shampoo|conditioner|hair ?oil|perfume|fragrance|deodorant|makeup|nail|soap|body wash|lotion)\b/i],
  ["health", /\b(supplement|protein|vitamin|capsule|tablet|gumm(y|ies)|whey|collagen|ayurved|probiotic|fitness|yoga|massager|posture|orthopedic)\b/i],
  ["food", /\b(tea|coffee|snack|chocolate|cookie|namkeen|masala|spice|ghee|honey|oil|juice|drink|sauce|pickle|flour|atta|rice|dal|makhana|nuts|dry ?fruits?|sweets?|mithai|cake)\b/i],
  ["fashion", /\b(shirt|t-?shirt|tee|top|dress|kurta|kurti|saree|sari|lehenga|jeans|trousers|pants|shorts|hoodie|jacket|sweater|shoes?|sneakers?|sandals?|heels|bag|handbag|wallet|backpack|sunglasses|eyewear|watch|belt|cap|socks)\b/i],
  ["tech", /\b(speaker|bluetooth|earbuds?|headphones?|charger|power ?bank|cable|smart ?watch|gadget|lamp|light|led|camera|mouse|keyboard|phone|fan|projector|magnet|clock)\b/i],
  ["home", /\b(decor|home|kitchen|cookware|pan|bottle|mug|cup|bedsheet|pillow|cushion|mattress|curtain|towel|vase|candle|frame|wall art|idol|diya|organi[sz]er|storage|furniture|chair|table)\b/i],
];
export function productKind(text: string): ProductKind | null {
  for (const [k, re] of KIND_RE) if (re.test(text)) return k;
  return null;
}
const SHOWS = ["product", "offer", "callouts", "review", "us-vs-them", "gift", "before-after", "benefit", "price"];
type Tagged = Template & { fam?: string[]; cat?: string; tags?: string[] };
// 12 library ads for this kind of product: made for it first, then formats that work for any product; a festival
// greeting only after the rest; an ad made for ANOTHER kind of product (a chair for a plush toy) never.
export function libraryFor(kind: string | null, exclude: string[] = [], n = 12): Idea[] {
  const all = codedTemplates as Tagged[];
  const rank = (t: Tagged) => {
    const g = t.tags || [], fest = g.includes("festive") ? 1 : 0;
    if (kind && g.includes(kind)) return fest;        // made for this kind of product
    if (g.includes("any")) return (SHOWS.some((f) => (t.fam || []).includes(f)) ? 2 : 3) + fest * 2; // works for any product: ones that show the product first
    return kind ? -1 : 6 + fest;                      // made for another kind: left out when the kind is known
  };
  const list = all.map((t) => ({ t, r: rank(t) })).filter((x) => x.r >= 0).sort((a, b) => a.r - b.r);
  const out: Idea[] = [], names = new Set<string>();
  for (const { t, r } of list) {
    if (exclude.includes(t.id) || names.has(t.name)) continue;
    names.add(t.name); out.push({ tplId: t.id, title: t.name, angle: t.name, hook: "", why: t.why || "", seen: r <= 1 && kind ? KIND_LABEL[kind] || "" : "", stage: t.stage, usesPrice: false });
    if (out.length === n) break;
  }
  return out;
}
