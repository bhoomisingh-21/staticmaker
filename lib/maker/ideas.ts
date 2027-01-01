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
const KIND_CATS: Record<string, string[]> = {
  electronics: ["Tech & gadgets", "Home & kitchen", "Software & tech"], jewellery: ["Fashion & accessories"], clothes: ["Fashion & accessories"],
  beauty: ["Beauty & skincare", "Personal care"], festive: ["Home & kitchen"],
};
// words that mark a template as made for that kind of product (its name, note or the words on it)
const KIND_WORDS: Record<string, RegExp> = {
  jewellery: /jewel|necklace|bracelet|bangle|\brings?\b|earring|pendant|anklet|giva|silver|\bgold\b|925|diamond|making charges/i,
  clothes: /shirt|\btees?\b|hoodie|jacket|dress|kurta|saree|\bsari\b|denim|jeans|sweater|windcheater|cotton|linen|apparel/i,
  beauty: /skin|serum|cream|\bglow|\bface\b|\bhair|\blips?\b|spf|sunscreen|beauty|derma|shade/i,
  electronics: /speaker|audio|\bsound|smartwatch|earbud|headphone|charger|battery|bluetooth|gadget/i,
};
// library ads in "Fashion & accessories" sorted by what they actually show (looked at one by one)
const KIND_IDS: Record<string, string[]> = {
  jewellery: ["i004", "i060", "i061", "i062", "i066", "i079", "i083", "i084", "i087", "i095", "i102", "i109"],
  clothes: ["w14", "i003", "i021", "i022", "i023", "i024", "i029", "i030", "i031", "i076", "i100", "c17", "i108"],
};
const tagOf = (t: Template) => { const id = t.id.replace(/^lib-/, ""); return Object.keys(KIND_IDS).find((k) => KIND_IDS[k].includes(id)); };
const txt = new Map<string, string>();
const words = (t: Template) => { let v = txt.get(t.id); if (v === undefined) { const x = t as Template & { sample?: unknown; cat?: string }; v = `${t.name} ${t.why || ""} ${JSON.stringify(x.sample || "")}`; txt.set(t.id, v); } return v; };
const ANY_FAM = ["screenshot", "review", "offer", "urgency", "us-vs-them", "gift", "callouts", "product"];
export function libraryFor(kind: string | null, exclude: string[] = [], n = 12): Idea[] {
  const cats = kind ? KIND_CATS[kind] || [] : ["Home & kitchen", "Tech & gadgets"];
  const all = codedTemplates as (Template & { fam?: string[]; cat?: string })[];
  const fest = (t: { fam?: string[] }) => Number((t.fam || []).includes("festive")); // a festival greeting only suits its season: last
  const re = kind ? KIND_WORDS[kind] : undefined, fit = (t: Template) => Number(tagOf(t) === kind || (!tagOf(t) && !!re && re.test(words(t)))); // made for this kind first
  // made for ANOTHER kind of product (a hoodie ad for a bracelet): left out
  const other = (t: Template) => !!kind && !fit(t) && (!!tagOf(t) || Object.entries(KIND_WORDS).some(([k, r]) => k !== kind && r.test(words(t))));
  const mine = all.filter((t) => t.cat && cats.includes(t.cat) && !other(t)).sort((a, b) => fit(b) - fit(a) || fest(a) - fest(b));
  const any = all.filter((t) => !t.cat && (t.fam || []).some((f) => ANY_FAM.includes(f)) && !other(t)).sort((a, b) => fit(b) - fit(a));
  const out: Idea[] = [], names = new Set<string>();
  for (const t of [...mine, ...any]) {
    if (exclude.includes(t.id) || names.has(t.name)) continue;
    names.add(t.name); out.push({ tplId: t.id, title: t.name, angle: t.name, hook: "", why: t.why || "", seen: t.cat && cats.includes(t.cat) ? t.cat : "", stage: t.stage, usesPrice: false });
    if (out.length === n) break;
  }
  return out;
}
