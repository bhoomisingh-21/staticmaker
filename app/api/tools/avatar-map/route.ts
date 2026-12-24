// POST /api/tools/avatar-map → 4 different researched customer avatars for one product, each mapped into
// 8 branches with hooks. The buyer the person named comes first; the others are other real ways people buy it
// (a business buying in bulk, the family at home, gifting…), so they can target more than one group.
import type { NextRequest } from "next/server";
import { researchOrWrite } from "@/lib/ai/research";
import { LANG, RULES, clip, list, pick, runTool } from "@/lib/tools/common";
import { AV_BRANCHES, type Avatar, type AvatarOne, type AvatarResult } from "@/lib/tools/types";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

type Raw = { kind?: string; why?: string; avatar?: Partial<Avatar>; branches?: Record<string, { items?: string[]; hooks?: string[] }> };

export async function POST(req: NextRequest) {
  return runTool(req, "avatar-map", async (b) => {
    const product = clip(b.product, 400);
    if (product.length < 3) throw new Error("Tell us what you sell first.");
    const lang = pick(String(b.lang), ["en", "hl", "hi"] as const, "en");
    const named = clip(b.audience, 200);
    const prompt = `You are a consumer researcher for Indian D2C brands. Build 4 DIFFERENT ideal-customer avatars for this product, based on real research.

PRODUCT (from the user): ${product}
WHO THEY THINK BUYS IT (optional): ${named || "not given"}
PRICE (optional): ${clip(b.price, 60) || "not given"}

Use Google Search: reviews (Amazon.in, Nykaa, Flipkart, brand sites), Reddit, Quora, YouTube comments for this kind of product in India.

The 4 avatars must buy or use the product for clearly different reasons and in different settings.
${named ? `Avatar 1 is the buyer they named (${named}). Avatars 2–4 are OTHER kinds of buyers they may not have thought of.` : "Start with the most common buyer, then 3 others."}
Think wide: personal use, family/home use, a business or professional buying it (e.g. for coffee: a café or restaurant owner, an office pantry manager), gifting, a student, an older parent, someone switching from a home remedy or a competitor. Only include groups that really buy this kind of product.

For each avatar:
- kind: 2–4 words naming the group (e.g. "Café owners", "Working adults", "Home brewers")
- why: one line on why this group buys it (what you found)
- avatar: name (an Indian first name, or the business name + owner's first name for a business), age, city, job, line (a one-line story of their life and problem), quote (something they'd actually say), emoji
- branches: for each id below, 3 short, specific items (max 12 words each) and 2 ad hooks (max 14 words, in ${LANG[lang]}) built from that branch:
${AV_BRANCHES.map((x) => `  - ${x.id}: ${x.title}`).join("\n")}

${RULES}

Reply with ONLY this JSON:
{"avatars":[{"kind":"","why":"","avatar":{"name":"","age":"","city":"","job":"","line":"","quote":"","emoji":""},"branches":{${AV_BRANCHES.map((x) => `"${x.id}":{"items":[""],"hooks":[""]}`).join(",")}}}]}`;
    const r = await researchOrWrite<{ avatars?: Raw[] }>(prompt, 0.85);
    const avatars: AvatarOne[] = (r.data.avatars || []).slice(0, 4).map((x) => {
      const a = x?.avatar || {};
      const branches: AvatarOne["branches"] = {};
      for (const br of AV_BRANCHES) { const v = x?.branches?.[br.id]; branches[br.id] = { items: list(v?.items, 4, 120), hooks: list(v?.hooks, 2, 140) }; }
      return {
        kind: clip(x?.kind, 40) || clip(a.job, 40), why: clip(x?.why, 220), branches,
        avatar: { name: clip(a.name, 40), age: clip(a.age, 10), city: clip(a.city, 30), job: clip(a.job, 50), line: clip(a.line, 240), quote: clip(a.quote, 200), emoji: clip(a.emoji, 4) || "🙂" },
      };
    }).filter((x) => x.avatar.name && Object.values(x.branches).some((v) => v.items.length));
    if (!avatars.length) throw new Error("The research didn't come back. Please try again.");
    const out: AvatarResult = { avatars, sources: r.sources, searches: r.searches, offline: r.offline };
    return out;
  });
}
