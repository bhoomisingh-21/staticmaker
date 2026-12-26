// Shared between the hook generator's page and its API
export const MOODS = [
  { id: "quirky", label: "Quirky" },
  { id: "direct", label: "Direct" },
  { id: "bold", label: "Bold" },
  { id: "scary", label: "Scary fact" },
  { id: "emotional", label: "Emotional" },
  { id: "desi", label: "Desi relatable" },
  { id: "calm", label: "Calm & premium" },
] as const;
export const STYLES: Record<string, { label: string }> = {
  problem: { label: "Problem" },
  curiosity: { label: "Curiosity" },
  proof: { label: "Proof" },
  contrarian: { label: "Contrarian" },
  offer: { label: "Offer" },
  desi: { label: "Desi" },
  scary: { label: "Scary fact" },
};
export type HookInput = { product: string; audience: string; offer: string; platform: string; moods: string[]; lang: string };
export type Hook = { style: string; text: string; why: string; pick?: boolean; fact?: number | null; risk?: string };
export type HookResearch = {
  category: string;
  competitors: { name: string; angle: string }[];
  buyerWords: string[];
  cliches: string[];
  gap: string;
  facts: { fact: string; source: string }[];
};
export type HookResult = { research: HookResearch; hooks: Hook[]; sources: { title: string; url: string }[]; searches: string[]; offline?: boolean };
