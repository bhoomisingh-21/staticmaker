// Shared between the hook generator's page and its API
export const MOODS = [
  { id: "quirky", label: "Quirky", emoji: "🤪" },
  { id: "direct", label: "Direct", emoji: "🎯" },
  { id: "bold", label: "Bold", emoji: "💥" },
  { id: "scary", label: "Scary fact", emoji: "😱" },
  { id: "emotional", label: "Emotional", emoji: "🥹" },
  { id: "desi", label: "Desi relatable", emoji: "🇮🇳" },
  { id: "calm", label: "Calm & premium", emoji: "🌿" },
] as const;
export const STYLES: Record<string, { label: string; color: string }> = {
  problem: { label: "Problem", color: "#FFD6D9" },
  curiosity: { label: "Curiosity", color: "#E4DCFF" },
  proof: { label: "Proof", color: "#D6F5E3" },
  contrarian: { label: "Contrarian", color: "#FFE9B8" },
  offer: { label: "Offer", color: "#CFEFFF" },
  desi: { label: "Desi", color: "#FFD6C2" },
  scary: { label: "Scary fact", color: "#F0E1FF" },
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
