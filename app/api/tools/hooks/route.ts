// POST /api/tools/hooks → researches the category on Google (Gemini + Search), then writes hooks.
// One free run without signing in; after that, sign in (see lib/tools/gate.ts).
import { NextResponse, type NextRequest } from "next/server";
import { gate, markFreeRun } from "@/lib/tools/gate";
import { researchOrWrite } from "@/lib/ai/research";
import { MOODS, STYLES, type Hook, type HookInput, type HookResearch, type HookResult } from "@/lib/tools/hooks";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const LANG: Record<string, string> = { en: "English", hl: "Hinglish (Hindi words in Latin letters, mixed with English, the way people text in India)", hi: "Hindi in Devanagari script" };
const PLATFORM: Record<string, string> = { feed: "a Meta feed static ad (the hook is the big headline people read first)", reels: "a Meta Reels/Stories ad (the hook is the first line said or shown in 2 seconds)", any: "Meta ads (feed and Reels)" };

function prompt(i: HookInput) {
  const moods = i.moods.map((m) => MOODS.find((x) => x.id === m)?.label).filter(Boolean).join(", ") || "Direct";
  return `You are a senior performance creative strategist for Indian D2C brands. First RESEARCH on Google Search, then write ad hooks.

PRODUCT (from the user): ${i.product}
WHO IT'S FOR (from the user, may be empty): ${i.audience || "not given, work it out from research"}
PRICE / OFFER (from the user, may be empty): ${i.offer || "not given"}
WHERE: ${PLATFORM[i.platform] || PLATFORM.any}
MOOD THEY WANT: ${moods}
LANGUAGE OF THE HOOKS: ${LANG[i.lang] || LANG.en}

STEP 1, RESEARCH (use Google Search, several searches):
- Find the product category and 3 to 5 real competitor brands selling similar products in India (D2C, Amazon, Nykaa, Flipkart etc.). For each, the main angle or promise their ads and product pages push.
- Read reviews, Reddit, Quora and YouTube comments about this kind of product. Collect 4 to 6 short phrases in the buyers' own words: complaints, wishes, moments of use.
- Note 3 to 5 claims/phrases EVERY competitor already uses (clichés to avoid).
- Find the gap: one thing buyers care about that competitors don't say well.
- Collect up to 3 surprising, true facts about the problem or category that you found in sources (for "scary fact" hooks). Only real facts from pages you found, with the site name.

STEP 2, HOOKS: write 12 hooks.
- Each hook at most 14 words. Specific, concrete, scroll-stopping. Use the research: buyer words, the gap, and avoid the clichés.
- Mix styles. Use these style ids only: ${Object.keys(STYLES).join(", ")}. Lean towards the mood(s) asked: ${moods}. Include "scary" only if you found a real fact, and set "fact" to its index in facts.
- Numbers, prices, discounts and claims ONLY if the user typed them or they come from a fact you found. Never invent stats, reviews, awards or customer counts.
- Meta ad policy: never say or imply personal attributes ("Are you overweight?", "your acne"), no before/after body promises, no cure or medical claims, no fake urgency. Never use these words: elevate, unlock, transform, journey, ritual, game-changer. If a hook is borderline, put a short warning in "risk".
- Mark exactly 3 strongest hooks with "pick": true.
- "why": one short line on why it works, mentioning the research when relevant.

Reply with ONLY this JSON, no other text:
{"research":{"category":"","competitors":[{"name":"","angle":""}],"buyerWords":[""],"cliches":[""],"gap":"","facts":[{"fact":"","source":""}]},"hooks":[{"style":"","text":"","why":"","pick":false,"fact":null,"risk":""}]}`;
}

export async function POST(req: NextRequest) {
  const g = await gate(req, "hook-generator");
  if (!g.ok) return g.res;
  const b = (await req.json().catch(() => null)) as Partial<HookInput> | null;
  const input: HookInput = {
    product: clip(b?.product, 300), audience: clip(b?.audience, 200), offer: clip(b?.offer, 120),
    platform: ["feed", "reels", "any"].includes(String(b?.platform)) ? String(b?.platform) : "any",
    moods: (Array.isArray(b?.moods) ? b!.moods : []).map(String).filter((m) => MOODS.some((x) => x.id === m)).slice(0, 3),
    lang: ["en", "hl", "hi"].includes(String(b?.lang)) ? String(b?.lang) : "en",
  };
  if (input.product.length < 3) return NextResponse.json({ error: "Tell us what you sell first." }, { status: 400 });

  try {
    const r = await researchOrWrite<{ research?: Partial<HookResearch>; hooks?: Partial<Hook>[] }>(prompt(input));
    const rs = r.data.research || {};
    const facts = (r.offline ? [] : rs.facts || []) // no search, no facts
      .map((f) => ({ fact: clip(f?.fact, 240), source: clip(f?.source, 80) })).filter((f) => f.fact).slice(0, 3);
    const hooks: Hook[] = (r.data.hooks || []).map((h) => ({
      style: STYLES[String(h?.style)] ? String(h?.style) : "curiosity",
      text: clip(h?.text, 160), why: clip(h?.why, 200), pick: !!h?.pick, risk: clip(h?.risk, 140),
      fact: typeof h?.fact === "number" && facts[h.fact] ? h.fact : null,
    })).filter((h) => h.text && (h.style !== "scary" || h.fact !== null)).slice(0, 14);
    if (!hooks.length) throw new Error("The research didn't come back. Please try again.");
    const out: HookResult = {
      research: {
        category: clip(rs.category, 80),
        competitors: (rs.competitors || []).map((c) => ({ name: clip(c?.name, 40), angle: clip(c?.angle, 140) })).filter((c) => c.name).slice(0, 5),
        buyerWords: (rs.buyerWords || []).map((w) => clip(w, 120)).filter(Boolean).slice(0, 6),
        cliches: (rs.cliches || []).map((w) => clip(w, 60)).filter(Boolean).slice(0, 5),
        gap: clip(rs.gap, 260), facts,
      },
      hooks, sources: r.sources, searches: r.searches, offline: r.offline,
    };
    const res = NextResponse.json(out);
    return g.anon && !out.offline ? markFreeRun(res) : res; // an unresearched answer doesn't use up the free run
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Something went wrong. Please try again." }, { status: 502 });
  }
}
