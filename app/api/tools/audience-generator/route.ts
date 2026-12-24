// POST /api/tools/audience-generator → researched buyer segments for a product, with Meta targeting ideas.
import type { NextRequest } from "next/server";
import { geminiResearch } from "@/lib/ai/research";
import { RULES, clip, list, pick, runTool } from "@/lib/tools/common";
import type { AudienceResult, Segment } from "@/lib/tools/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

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

Then describe 3 distinct buyer segments. For each:
- name (2 to 4 words, vivid), emoji, who (age range, life stage, city tier, one line), size: "niche", "medium" or "broad"
- pains (3 to 4), desires (3), moments (3 everyday moments when they need it), objections (3, in their words), words (4 short phrases in the buyers' own words, from reviews)
- hangouts (4: kinds of creators, apps, communities), interests (5 Meta interest ideas to test, real interests that usually exist in Meta Ads Manager)
- angle (the message that would win them, one line) and hook (one example ad hook, max 14 words)
Also: avoid (3 kinds of people NOT worth targeting and why), competitors (name + who their ads target).

${RULES}

Reply with ONLY this JSON:
{"category":"","segments":[{"name":"","emoji":"","who":"","size":"medium","pains":[""],"desires":[""],"moments":[""],"objections":[""],"words":[""],"hangouts":[""],"interests":[""],"angle":"","hook":""}],"avoid":[""],"competitors":[{"name":"","targets":""}]}`;
    const r = await geminiResearch<{ category?: string; segments?: Partial<Segment>[]; avoid?: string[]; competitors?: { name?: string; targets?: string }[] }>(prompt, 0.8);
    const segments: Segment[] = (r.data.segments || []).slice(0, 3).map((s) => ({
      name: clip(s?.name, 50), emoji: clip(s?.emoji, 4) || "🎯", who: clip(s?.who, 200), size: pick(String(s?.size), ["niche", "medium", "broad"] as const, "medium"),
      pains: list(s?.pains, 4), desires: list(s?.desires, 3), moments: list(s?.moments, 3), objections: list(s?.objections, 3), words: list(s?.words, 4, 100),
      hangouts: list(s?.hangouts, 4, 80), interests: list(s?.interests, 5, 50), angle: clip(s?.angle, 200), hook: clip(s?.hook, 140),
    })).filter((s) => s.name);
    if (!segments.length) throw new Error("The research didn't come back. Please try again.");
    const out: AudienceResult = {
      category: clip(r.data.category, 80), segments, avoid: list(r.data.avoid, 3, 200),
      competitors: (r.data.competitors || []).map((c) => ({ name: clip(c?.name, 40), targets: clip(c?.targets, 160) })).filter((c) => c.name).slice(0, 4),
      sources: r.sources, searches: r.searches,
    };
    return out;
  });
}
