// Ad ideas for a product, shown as soon as the product arrives on /make so people pick instead of prompting.
// quickIdeas() = instant, built-in picks; /api/ideas = researched ones (what competitors run, what's booming).
import { templateById, type Stage } from "@/lib/templates";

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
  return list.filter((i) => templateById(i.tplId)).slice(0, 5);
}
