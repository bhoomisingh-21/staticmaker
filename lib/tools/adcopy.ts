// Shared between the primary text & headline generator's page and its API
export const ANGLES: Record<string, { label: string }> = {
  problem: { label: "Problem first" },
  story: { label: "Mini story" },
  proof: { label: "Buyer proof" },
  offer: { label: "Offer-led" },
  contrast: { label: "Us vs them" },
  curiosity: { label: "Curiosity" },
  desi: { label: "Desi relatable" },
};
export const LENGTHS = [
  { id: "short", label: "Short" },
  { id: "medium", label: "Medium" },
  { id: "long", label: "Story" },
];
export type CopyInput = { product: string; audience: string; offer: string; hook: string; moods: string[]; lang: string; length: string };
export type CopySet = { angle: string; primary: string; headline: string; description: string; why: string; pick?: boolean };
export type CopyResearch = { category: string; gap: string; buyerWords: string[]; cliches: string[] };
export type CopyResult = { research: CopyResearch; sets: CopySet[]; headlines: string[]; sources: { title: string; url: string }[]; searches: string[]; offline?: boolean };
export type CopyMore = { sets?: CopySet[]; headlines?: string[]; offline?: boolean };
// Meta shows about 125 characters of primary text before "See more", and about 40 of a headline
export const PRIMARY_FOLD = 125, HEADLINE_MAX = 40;
