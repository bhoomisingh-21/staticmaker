// POST /api/tools/beginner-guide → a first-month Meta ads plan for one niche, budget and price, researched live.
import type { NextRequest } from "next/server";
import { researchOrWrite } from "@/lib/ai/research";
import { RULES, clip, list, pick, runTool } from "@/lib/tools/common";
import type { GuideResult, GuideWeek } from "@/lib/tools/types";
import { fitWeeks } from "@/lib/tools/budget";
import { templates } from "@/lib/templates";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const FORMATS = templates.map((t) => `${t.id}: ${t.name}`).join("; ");
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export async function POST(req: NextRequest) {
  return runTool(req, "beginner-guide", async (b) => {
    const niche = clip(b.niche, 100);
    if (niche.length < 3) throw new Error("Tell us your category first.");
    const budget = Math.max(0, Math.min(10_000_000, Number(b.budget) || 0)), price = Math.max(0, Math.min(1_000_000, Number(b.price) || 0));
    const level = pick(String(b.level), ["new", "some"] as const, "new");
    const prompt = `You are a Meta ads coach for Indian D2C founders. Write a practical first-month plan.

CATEGORY: ${niche}
MONTHLY AD BUDGET: ${budget ? inr(budget) : "not given (assume a small one, around ₹30,000)"}
PRODUCT PRICE: ${price ? inr(price) : "not given"}
EXPERIENCE: ${level === "new" ? "never run Meta ads before" : "has run a few ads, wants structure"}

Use Google Search for what currently works for this category's Meta ads in India (formats, angles, seasonality, policy issues for this category) and Meta's current guidance on campaign setup (Advantage+ / learning phase). Only state benchmarks (CTR, CPA, ROAS) if a source gives them, and say they vary.

Write:
- summary (2 sentences), works (4 things that work in this category now), watchOuts (3)
- setup: objective, structure (campaigns and ad sets, plain words), split (how to split THEIR budget, in ₹), audience (broad vs interests, for a new account), placements
- weeks: exactly 4 weeks, each with title, goal, budget (₹ for that week, from their budget), actions (3 to 4), watch (2 numbers or signals to check)
- creatives: 5 creatives to test first: format (pick ids from this list: ${FORMATS}), angle, why
- kill (3 rules for when to turn an ad off), scale (3 rules for when to put more money in)
- mistakes (4 common mistakes in this category), compliance (Meta policy or Indian ad rules to watch for this category; empty list if none)
- checklist: 8 short to-dos before launching

Plain words for a beginner, no jargon without explaining it.
${RULES}

Reply with ONLY this JSON:
{"summary":"","works":[""],"watchOuts":[""],"setup":{"objective":"","structure":"","split":"","audience":"","placements":""},"weeks":[{"title":"","goal":"","budget":"","actions":[""],"watch":[""]}],"creatives":[{"format":"","angle":"","why":""}],"kill":[""],"scale":[""],"mistakes":[""],"compliance":[""],"checklist":[""]}`;
    const r = await researchOrWrite<Partial<{ summary: string; works: string[]; watchOuts: string[]; setup: Partial<GuideResult["setup"]>; weeks: Partial<GuideWeek>[]; creatives: { format?: string; angle?: string; why?: string }[]; kill: string[]; scale: string[]; mistakes: string[]; compliance: string[]; checklist: string[] }>>(prompt, 0.6);
    const d = r.data, st = d.setup || {};
    const out: GuideResult = {
      summary: clip(d.summary, 400), works: list(d.works, 4, 200), watchOuts: list(d.watchOuts, 3, 200),
      setup: { objective: clip(st.objective, 240), structure: clip(st.structure, 400), split: clip(st.split, 300), audience: clip(st.audience, 300), placements: clip(st.placements, 200) },
      weeks: (d.weeks || []).slice(0, 4).map((w) => ({ title: clip(w?.title, 60), goal: clip(w?.goal, 200), budget: clip(w?.budget, 60), actions: list(w?.actions, 4, 200), watch: list(w?.watch, 2, 160) })).filter((w) => w.title),
      creatives: (d.creatives || []).slice(0, 5).map((c) => { const t = templates.find((x) => x.id === c?.format); return { format: t?.name || clip(c?.format, 60), template: t?.id || "", angle: clip(c?.angle, 160), why: clip(c?.why, 200) }; }).filter((c) => c.angle),
      kill: list(d.kill, 3, 200), scale: list(d.scale, 3, 200), mistakes: list(d.mistakes, 4, 200), compliance: list(d.compliance, 4, 200), checklist: list(d.checklist, 8, 140),
      sources: r.sources, searches: r.searches, offline: r.offline,
    };
    fitWeeks(out.weeks.map((w) => w.budget), budget).forEach((b, i) => { out.weeks[i].budget = b; });
    if (!out.weeks.length) throw new Error("The research didn't come back. Please try again.");
    return out;
  });
}
