// POST /api/tools/audience-generator → researched buyer segments for a product, with Meta targeting ideas.
import type { NextRequest } from "next/server";
import { researchOrWrite } from "@/lib/ai/research";
import { RULES, clip, list, pick, runTool } from "@/lib/tools/common";
import type { AudienceResult, Segment } from "@/lib/tools/types";
import { templateById, templates } from "@/lib/templates";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  return runTool(req, "audience-generator", async (b) => {
    const product = clip(b.product, 400);
    if (product.length < 3) throw new Error("Tell us what you sell first.");
    const prompt = `You are a consumer researcher for Indian D2C brands. Find out who really buys this kind of product in India.

PRODUCT (from the user): ${product}
PRICE (optional): ${clip(b.price, 60) || "not given"}
SOLD ON (optional): ${clip(b.where, 80) || "not given"}
NOTES (optional): ${clip(b.notes, 200) || "none"}

Use Google Search: read reviews (Amazon.in, Nykaa, Flipkart, brand sites), Reddit (r/india, r/IndianSkincareAddicts and similar), Quora and YouTube comments about this kind of product, and look at 3 competitors and who their ads speak to.

Then describe 4 buyer segments that are REALLY different from each other: different reasons to buy, different moments, different budgets. Not the same person at two ages. Include at least one segment people usually miss (gifting, a business or bulk buyer, a parent buying for family, a switcher from a competitor or home remedy).
For each:
- name (2 to 4 words, vivid, e.g. "Monsoon frizz fighters"), who (age range, life stage, city tier, one line), size: "niche", "medium" or "broad"
- why: one line on what you found that shows this group exists (e.g. "lots of Nykaa reviews mention postpartum hair fall")
- pains (3 to 4), desires (3), moments (3 everyday moments when they need it), objections (3, in their words), words (4 short phrases in the buyers' own words, from reviews)
- hangouts (4: kinds of creators, apps, communities), interests (5 Meta interest ideas to test, real interests that usually exist in Meta Ads Manager)
- setup: {"age":"e.g. 24-38","gender":"Women / Men / All","places":"e.g. Metros + Tier 1, or All India"}
- angle (the message that would win them, one line) and hook (one example ad hook, max 14 words, in their language)
- format: the id of the ONE ad format below that would work best on them
Also: avoid (3 kinds of people NOT worth targeting and why), competitors (name + who their ads target).

AD FORMATS (id: name):
${templates.map((t) => `${t.id}: ${t.name}`).join("\n")}

${RULES}

Reply with ONLY this JSON:
{"category":"","segments":[{"name":"","who":"","size":"medium","why":"","pains":[""],"desires":[""],"moments":[""],"objections":[""],"words":[""],"hangouts":[""],"interests":[""],"setup":{"age":"","gender":"","places":""},"angle":"","hook":"","format":""}],"avoid":[""],"competitors":[{"name":"","targets":""}]}`;
    const r = await researchOrWrite<{ category?: string; segments?: Partial<Segment>[]; avoid?: string[]; competitors?: { name?: string; targets?: string }[] }>(prompt, 0.8);
    const segments: Segment[] = (r.data.segments || []).slice(0, 4).map((s) => ({
      name: clip(s?.name, 50), who: clip(s?.who, 200), size: pick(String(s?.size), ["niche", "medium", "broad"] as const, "medium"),
      pains: list(s?.pains, 4), desires: list(s?.desires, 3), moments: list(s?.moments, 3), objections: list(s?.objections, 3), words: list(s?.words, 4, 100),
      hangouts: list(s?.hangouts, 4, 80), interests: list(s?.interests, 5, 50), angle: clip(s?.angle, 200), hook: clip(s?.hook, 140),
      why: r.offline ? "" : clip(s?.why, 220), // "reviews say…" is only true if it searched
      setup: s?.setup ? { age: clip(s.setup.age, 20), gender: clip(s.setup.gender, 20), places: clip(s.setup.places, 60) } : undefined,
      format: templateById(clip(s?.format, 40))?.id, formatName: templateById(clip(s?.format, 40))?.name,
    })).filter((s) => s.name);
    if (!segments.length) throw new Error("The research didn't come back. Please try again.");
    const out: AudienceResult = {
      category: clip(r.data.category, 80), segments, avoid: list(r.data.avoid, 3, 200),
      competitors: (r.data.competitors || []).map((c) => ({ name: clip(c?.name, 40), targets: clip(c?.targets, 160) })).filter((c) => c.name).slice(0, 4),
      sources: r.sources, searches: r.searches, offline: r.offline,
    };
    return out;
  });
}
