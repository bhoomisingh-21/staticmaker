// POST /api/tools/creative-machine → product (+ optional photo) and a mood → 3 full ad angles.
import type { NextRequest } from "next/server";
import { researchOrWrite } from "@/lib/ai/research";
import { LANG, RULES, clip, imagePart, list, pick, runTool } from "@/lib/tools/common";
import { CM_MOODS, type CmAngle, type CmResult } from "@/lib/tools/types";
import { templates } from "@/lib/templates";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const FORMATS = templates.map((t) => `${t.id} (${t.stage}): ${t.name}`).join("\n");

export async function POST(req: NextRequest) {
  return runTool(req, "creative-machine", async (b) => {
    const product = clip(b.product, 400), photo = imagePart(b.photo);
    if (product.length < 3 && !photo) throw new Error("Tell us what you sell, or upload a product photo.");
    const mood = CM_MOODS.find((m) => m.id === b.mood) || CM_MOODS[0];
    const lang = pick(String(b.lang), ["en", "hl", "hi"] as const, "en");
    const prompt = `You are a senior creative strategist for Indian D2C brands. Build a creative strategy for Meta static ads.

PRODUCT (from the user): ${product || "see the photo"}
${photo ? "A PRODUCT PHOTO is attached: look at it closely (what it is, packaging, colours, who it's for)." : ""}
WHO IT'S FOR (optional): ${clip(b.audience, 200) || "work it out"}
PRICE / OFFER (optional): ${clip(b.offer, 120) || "not given"}
MOOD: ${mood.label} (${mood.line}). Every line must feel ${mood.label.toLowerCase()}.
LANGUAGE OF THE AD COPY: ${LANG[lang]}

First use Google Search to find 3 to 4 competitors selling similar products in India and the main angle each pushes, and the gap: what buyers care about that competitors don't say.

Then write 3 DIFFERENT angles, one for each funnel stage (tofu = strangers, mofu = considering, bofu = ready to buy). For each angle:
- name (2 to 5 words), insight (the buyer truth it's built on, one sentence)
- hooks: 3 scroll-stopping first lines, max 14 words each
- primaryShort: Meta primary text, 1 to 2 lines; primaryLong: 4 to 6 short lines with line breaks (\\n), can use 1 to 2 emojis
- headlines: 3 options, max 6 words each; description: max 10 words; cta: one of Shop now, Learn more, Order now, Get offer, Sign up
- visual: what the static ad shows, specific enough for a designer (layout, product placement, text on image)
- format: the id of the best matching format from this list:
${FORMATS}

${RULES}

Reply with ONLY this JSON:
{"understood":"one line on what the product is","gap":"","competitors":[{"name":"","angle":""}],"angles":[{"name":"","insight":"","stage":"tofu","hooks":[""],"primaryShort":"","primaryLong":"","headlines":[""],"description":"","cta":"","visual":"","format":""}]}`;
    const r = await researchOrWrite<{ understood?: string; gap?: string; competitors?: { name?: string; angle?: string }[]; angles?: Partial<CmAngle>[] }>(prompt, 0.95, photo ? [photo] : []);
    const angles: CmAngle[] = (r.data.angles || []).slice(0, 3).map((a) => {
      const t = templates.find((x) => x.id === a?.format);
      return {
        name: clip(a?.name, 60), insight: clip(a?.insight, 240), stage: pick(String(a?.stage), ["tofu", "mofu", "bofu"] as const, "tofu"),
        hooks: list(a?.hooks, 3, 140), primaryShort: clip(a?.primaryShort, 300), primaryLong: String(a?.primaryLong || "").slice(0, 900).trim(),
        headlines: list(a?.headlines, 3, 60), description: clip(a?.description, 90), cta: clip(a?.cta, 20) || "Shop now",
        visual: clip(a?.visual, 400), format: t?.id || "", formatName: t?.name || "",
      };
    }).filter((a) => a.name && a.hooks.length);
    if (!angles.length) throw new Error("The research didn't come back. Please try again.");
    const out: CmResult = {
      understood: clip(r.data.understood, 200), gap: clip(r.data.gap, 260),
      competitors: (r.data.competitors || []).map((c) => ({ name: clip(c?.name, 40), angle: clip(c?.angle, 140) })).filter((c) => c.name).slice(0, 4),
      angles, sources: r.sources, searches: r.searches, offline: r.offline,
    };
    return out;
  });
}
