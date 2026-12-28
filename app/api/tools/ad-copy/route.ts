// POST /api/tools/ad-copy → primary text + headlines for Meta ads.
// mode "new": researches the category on Google first (one free run without signing in).
// mode "more": writes more sets or headlines from the research already done, avoiding what they've seen.
import { NextResponse, type NextRequest } from "next/server";
import { gate, gateMore, markFreeRun } from "@/lib/tools/gate";
import { researchOrWrite } from "@/lib/ai/research";
import { copyJsonStrict } from "@/lib/ai/text";
import { MOODS } from "@/lib/tools/hooks";
import { ANGLES, HEADLINE_MAX, PRIMARY_FOLD, type CopyInput, type CopyMore, type CopyResearch, type CopyResult, type CopySet } from "@/lib/tools/adcopy";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const clip = (s: unknown, n: number) => String(s ?? "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, n);
const LANG: Record<string, string> = { en: "English", hl: "Hinglish (Hindi words in Latin letters, mixed with English, the way people text in India)", hi: "Hindi in Devanagari script" };
const LEN: Record<string, string> = {
  short: `SHORT: 1 to 2 lines, the whole primary text under ${PRIMARY_FOLD} characters so nothing hides behind "See more".`,
  medium: `MEDIUM: 3 to 5 short lines separated by line breaks. The first line (under ${PRIMARY_FOLD} characters) must work alone, because that's all people see before "See more".`,
  long: `STORY: 6 to 10 short lines, a tiny story with line breaks: the moment, the problem, the turn, the product, the offer, the call to action. The first line (under ${PRIMARY_FOLD} characters) must make them tap "See more".`,
};
const RULES = `RULES:
- Headlines: at most ${HEADLINE_MAX} characters, punchy, no full stop needed. Description: at most 30 characters (shown under the headline).
- Prices, discounts, numbers and claims ONLY if the user typed them or they come from research you found. Never invent stats, reviews, ratings, awards or customer counts.
- Meta ad policy: never say or imply personal attributes ("Are you overweight?", "your acne"), no before/after body promises, no cure or medical claims, no fake urgency or countdowns that aren't real.
- Never use these words: elevate, unlock, transform, journey, ritual, game-changer, revolutionary, indulge. No hashtags. At most 2 emojis per primary text, only if they fit the mood.
- Write like a real person texting a friend, not like a brand. Specific beats clever.`;

function base(i: CopyInput) {
  const moods = i.moods.map((m) => MOODS.find((x) => x.id === m)?.label).filter(Boolean).join(", ") || "Direct";
  return `PRODUCT (from the user): ${i.product}
WHO IT'S FOR (from the user, may be empty): ${i.audience || "not given, work it out"}
PRICE / OFFER (from the user, may be empty): ${i.offer || "not given"}
HOOK THEY WANT TO OPEN WITH (may be empty): ${i.hook || "none, write your own first lines"}
MOOD: ${moods}
LENGTH OF PRIMARY TEXT: ${LEN[i.length] || LEN.medium}
LANGUAGE: ${LANG[i.lang] || LANG.en}
Angle ids to use: ${Object.keys(ANGLES).join(", ")}.`;
}

const SHAPE = `{"angle":"","primary":"","headline":"","description":"","why":"","pick":false}`;

function newPrompt(i: CopyInput) {
  return `You are a senior Meta ads copywriter for Indian D2C brands. First RESEARCH on Google Search, then write ad copy.

${base(i)}

STEP 1, RESEARCH (use Google Search, a few searches): the category, what competitors' ads and product pages already say (clichés to avoid), 4 to 6 short phrases buyers use in reviews, Reddit or comments, and the gap: what buyers care about that nobody says well.

STEP 2, write 4 COPY SETS for 4 different angles. Each set = primary text + headline + description that work together. If they gave a hook, open at least 2 sets with it (you may tweak it slightly). "why": one short line on why it works, using the research. Mark the 1 strongest set with "pick": true.

STEP 3, write 10 extra HEADLINES in mixed styles (benefit, offer, curiosity, buyer words, desi).

${RULES}

Reply with ONLY this JSON, no other text:
{"research":{"category":"","gap":"","buyerWords":[""],"cliches":[""]},"sets":[${SHAPE}],"headlines":[""]}`;
}

function morePrompt(i: CopyInput, r: CopyResearch, avoid: string[], what: "sets" | "headlines") {
  return `You are a senior Meta ads copywriter for Indian D2C brands.

${base(i)}

WHAT WE ALREADY KNOW: category ${r.category || "unknown"}. The gap: ${r.gap || "unknown"}. Buyers say: ${r.buyerWords.join(" | ") || "unknown"}. Everyone already says (avoid): ${r.cliches.join(" | ") || "unknown"}.

THEY'VE ALREADY SEEN THESE, so write NEW ones with different first words, structures and ideas (no rewording of these):
${avoid.slice(-40).map((a) => "- " + a.replace(/\n/g, " / ").slice(0, 160)).join("\n")}

${what === "sets" ? `Write 4 NEW COPY SETS, each a different angle from the list, fresh ideas. "why": one short line. Mark the strongest with "pick": true.` : `Write 10 NEW HEADLINES in mixed styles.`}

${RULES}

Reply with ONLY this JSON, no other text:
${what === "sets" ? `{"sets":[${SHAPE}]}` : `{"headlines":[""]}`}`;
}

const cleanSets = (x: unknown): CopySet[] => (Array.isArray(x) ? x : []).map((s: Partial<CopySet>) => ({
  angle: ANGLES[String(s?.angle)] ? String(s?.angle) : "curiosity",
  primary: clip(s?.primary, 900), headline: clip(s?.headline, 60), description: clip(s?.description, 40), why: clip(s?.why, 200), pick: !!s?.pick,
})).filter((s) => s.primary && s.headline).slice(0, 6);
const cleanHeads = (x: unknown) => [...new Set((Array.isArray(x) ? x : []).map((h) => clip(h, 60)).filter(Boolean))].slice(0, 12);

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as (Partial<CopyInput> & { mode?: string; what?: string; research?: Partial<CopyResearch>; avoid?: string[] }) | null;
  const input: CopyInput = {
    product: clip(b?.product, 300), audience: clip(b?.audience, 200), offer: clip(b?.offer, 120), hook: clip(b?.hook, 160),
    moods: (Array.isArray(b?.moods) ? b!.moods : []).map(String).filter((m) => MOODS.some((x) => x.id === m)).slice(0, 2),
    lang: ["en", "hl", "hi"].includes(String(b?.lang)) ? String(b?.lang) : "en",
    length: ["short", "medium", "long"].includes(String(b?.length)) ? String(b?.length) : "medium",
  };
  if (input.product.length < 3) return NextResponse.json({ error: "Tell us what you sell first." }, { status: 400 });

  // more of the same, from research they already have
  if (b?.mode === "more") {
    const g = await gateMore(req);
    if (!g.ok) return g.res;
    const r = b.research || {};
    const research: CopyResearch = { category: clip(r.category, 80), gap: clip(r.gap, 260), buyerWords: (r.buyerWords || []).map((w) => clip(w, 120)).slice(0, 6), cliches: (r.cliches || []).map((w) => clip(w, 60)).slice(0, 5) };
    const what = b.what === "headlines" ? "headlines" : "sets";
    const avoid = (Array.isArray(b.avoid) ? b.avoid : []).map((a) => clip(a, 200)).filter(Boolean);
    try {
      const d = await copyJsonStrict<{ sets?: unknown; headlines?: unknown }>(morePrompt(input, research, avoid, what), { type: "OBJECT" }, 1, 4000);
      const seen = new Set(avoid.map((a) => a.toLowerCase()));
      const out: CopyMore = what === "sets" ? { sets: cleanSets(d.sets).filter((s) => !seen.has(s.primary.toLowerCase())) } : { headlines: cleanHeads(d.headlines).filter((h) => !seen.has(h.toLowerCase())) };
      if (!(out.sets?.length || out.headlines?.length)) throw new Error("Couldn't write new ones this time. Please try again.");
      return NextResponse.json(out);
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message || "Something went wrong. Please try again." }, { status: 502 });
    }
  }

  const g = await gate(req, "ad-copy-generator");
  if (!g.ok) return g.res;
  try {
    const r = await researchOrWrite<{ research?: Partial<CopyResearch>; sets?: unknown; headlines?: unknown }>(newPrompt(input), 0.9);
    const rs = r.data.research || {};
    const sets = cleanSets(r.data.sets);
    if (!sets.length) throw new Error("The copy didn't come back. Please try again.");
    const out: CopyResult = {
      research: { category: clip(rs.category, 80), gap: clip(rs.gap, 260), buyerWords: (rs.buyerWords || []).map((w) => clip(w, 120)).filter(Boolean).slice(0, 6), cliches: (rs.cliches || []).map((w) => clip(w, 60)).filter(Boolean).slice(0, 5) },
      sets, headlines: cleanHeads(r.data.headlines), sources: r.sources, searches: r.searches, offline: r.offline,
    };
    const res = NextResponse.json(out);
    return g.anon && !out.offline ? markFreeRun(res) : res;
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Something went wrong. Please try again." }, { status: 502 });
  }
}
