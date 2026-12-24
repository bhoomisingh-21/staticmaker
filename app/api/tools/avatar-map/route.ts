// POST /api/tools/avatar-map → one researched customer avatar, mapped into 8 branches with hooks for each.
import type { NextRequest } from "next/server";
import { geminiResearch } from "@/lib/ai/research";
import { LANG, RULES, clip, list, pick, runTool } from "@/lib/tools/common";
import { AV_BRANCHES, type Avatar, type AvatarResult } from "@/lib/tools/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  return runTool(req, "avatar-map", async (b) => {
    const product = clip(b.product, 400);
    if (product.length < 3) throw new Error("Tell us what you sell first.");
    const lang = pick(String(b.lang), ["en", "hl", "hi"] as const, "en");
    const prompt = `You are a consumer researcher for Indian D2C brands. Build ONE ideal-customer avatar for this product, based on real research.

PRODUCT (from the user): ${product}
WHO THEY THINK BUYS IT (optional): ${clip(b.audience, 200) || "not given"}
PRICE (optional): ${clip(b.price, 60) || "not given"}

Use Google Search: reviews (Amazon.in, Nykaa, Flipkart, brand sites), Reddit, Quora, YouTube comments for this kind of product in India.

avatar: name (an Indian first name), age, city, job, line (a one-line story of their life and problem), quote (something they'd actually say, in their words), emoji.
branches: for each of these ids, 4 short, specific items (max 12 words each) and 2 ad hooks (max 14 words, in ${LANG[lang]}) built from that branch:
${AV_BRANCHES.map((x) => `- ${x.id}: ${x.title}`).join("\n")}

${RULES}

Reply with ONLY this JSON:
{"avatar":{"name":"","age":"","city":"","job":"","line":"","quote":"","emoji":""},"branches":{${AV_BRANCHES.map((x) => `"${x.id}":{"items":[""],"hooks":[""]}`).join(",")}}}`;
    const r = await geminiResearch<{ avatar?: Partial<Avatar>; branches?: Record<string, { items?: string[]; hooks?: string[] }> }>(prompt, 0.85);
    const a = r.data.avatar || {};
    const branches: AvatarResult["branches"] = {};
    for (const x of AV_BRANCHES) {
      const br = r.data.branches?.[x.id];
      branches[x.id] = { items: list(br?.items, 5, 120), hooks: list(br?.hooks, 2, 140) };
    }
    if (!a.name || Object.values(branches).every((x) => !x.items.length)) throw new Error("The research didn't come back. Please try again.");
    const out: AvatarResult = {
      avatar: { name: clip(a.name, 30), age: clip(a.age, 10), city: clip(a.city, 30), job: clip(a.job, 50), line: clip(a.line, 240), quote: clip(a.quote, 200), emoji: clip(a.emoji, 4) || "🙂" },
      branches, sources: r.sources, searches: r.searches,
    };
    return out;
  });
}
