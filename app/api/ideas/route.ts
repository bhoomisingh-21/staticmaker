// POST /api/ideas → 6 ad ideas for one product, each in one of our formats, from research:
// what competitors in this niche are running on Meta (long-running ads = winners), and which static
// formats are booming across D2C right now, in any niche. Google Search via Gemini; plain AI if search is down.
import { NextResponse } from "next/server";
import { researchOrWrite } from "@/lib/ai/research";
import { guard } from "@/lib/maker/serverInputs";
import { templates, templateById, type Stage } from "@/lib/templates";
import { quickIdeas, type Idea, type IdeaResearch } from "@/lib/maker/ideas";

export const runtime = "nodejs";
export const maxDuration = 90;

const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const FORMATS = templates.map((t) => `${t.id} (${t.name}, ${t.stage}): ${t.why}`).join("\n");

function prompt(p: { name: string; about: string; price: number | null; was: number | null }, brand: string) {
  return `You are the head of creative strategy at a top Indian performance agency. A brand just gave you their product. Before anyone designs anything, RESEARCH what is working, then pitch 6 static ad ideas.

PRODUCT: ${p.name}${p.about ? `\nABOUT IT: ${p.about}` : ""}
BRAND: ${brand || "unknown"}
PRICE: ${p.price ? `₹${p.price}${p.was && p.was > p.price ? ` (MRP ₹${p.was})` : ""}` : "not given"}

RESEARCH with Google Search (several searches):
0. FIRST work out exactly what kind of product this is (e.g. "fridge magnet / home decor gift", "silver necklace", "bluetooth speaker", "rudraksha bracelet") and search for the static ads people are running RIGHT NOW for that exact kind of product in India: Meta Ad Library pages (facebook.com/ads/library) for brands selling it, ad swipe files, Instagram sponsored posts. Every idea must come from an ad style you saw used for this kind of product or one very close to it. Never pitch a format whose usual subject is a different category (no gym, protein or skincare framing for a home decor item, and so on).
1. The niche: 3 to 5 competitor brands in India selling this kind of product. What do their Meta / Instagram ads say and look like right now? Look for Meta Ad Library mentions, ad teardown posts, case studies, their Instagram. Ads running a long time are the winners: note them.
2. Booming static formats in 2026 across ALL D2C niches (not just this one): which static ad formats are brands copying because they work (e.g. notes-app, chat screenshots, comparison tables, comment sections, fake news front pages, receipts, lock-screen notifications). Look for ad swipe files, agency posts, Meta ads trend articles.

Then pitch 6 ideas. Each idea MUST use one format id from this list (pick the one that fits the idea best, use 6 different ids, mix TOFU/MOFU/BOFU):
${FORMATS}

For each idea:
- "title": a short, catchy name for the idea (max 6 words)
- "angle": what the ad says, specific to THIS product (one line)
- "hook": the headline, ready to use, max 12 words. No price or discount unless the idea is about the offer.
- "why": why it will work, naming the ads you saw for this kind of product (e.g. "Brand X has run a comparison ad for 3 months", "Chat-screenshot statics are the most copied D2C format this year"). Be concrete. Never invent numbers, reviews or ad run times you didn't find.
- "seen": the brand or source where you saw it working (short), or "" if it's a cross-niche trend
- "usesPrice": true only if the idea is about the price/offer
Order the ideas strongest first. Never use these words: elevate, unlock, transform, journey, game-changer.

Also return "trend": one sentence on what's booming in statics right now, and "rivals": the competitor brand names you looked at.

Reply with ONLY this JSON, no other text:
{"rivals":[""],"trend":"","ideas":[{"tplId":"","title":"","angle":"","hook":"","why":"","seen":"","usesPrice":false}]}`;
}

export async function POST(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const p = { name: clip(b.product?.name, 120) || "the product", about: clip(b.product?.about, 400), price: Number(b.product?.price) || null, was: Number(b.product?.was) || null };
  try {
    const r = await researchOrWrite<{ ideas?: Partial<Idea>[]; trend?: string; rivals?: string[] }>(prompt(p, clip(b.brand?.name, 60)), 0.8);
    const used = new Set<string>();
    const ideas: Idea[] = (r.data.ideas || []).map((i): Idea | null => {
      const t = templateById(String(i?.tplId || ""));
      if (!t || used.has(t.id)) return null;
      used.add(t.id);
      return { tplId: t.id, title: clip(i?.title, 60), angle: clip(i?.angle, 200), hook: clip(i?.hook, 120).replace(/^["“”]+|["“”]+$/g, ""), why: clip(i?.why, 260), seen: clip(i?.seen, 60), stage: t.stage as Stage, usesPrice: !!i?.usesPrice };
    }).filter((i): i is Idea => !!i && !!i.title && !!i.hook).slice(0, 6);
    if (!ideas.length) throw new Error("none");
    const out: IdeaResearch = { ideas, trend: clip(r.data.trend, 240), rivals: (r.data.rivals || []).map((x) => clip(x, 40)).filter(Boolean).slice(0, 5), sources: r.sources.slice(0, 6), offline: r.offline };
    return NextResponse.json(out);
  } catch {
    return NextResponse.json({ ideas: quickIdeas(p), trend: "", rivals: [], sources: [], offline: true } satisfies IdeaResearch);
  }
}
