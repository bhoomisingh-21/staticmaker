// Shapes shared by the part-2 tools' pages and their APIs
export type Src = { title: string; url: string };

export const CM_MOODS = [
  { id: "quirky", label: "Quirky", emoji: "🤪", line: "Weird, funny, memeable" },
  { id: "simple", label: "Simple", emoji: "🤍", line: "Clean, clear, no tricks" },
  { id: "attention", label: "Attention-grabbing", emoji: "🚨", line: "Loud, bold, can't miss it" },
  { id: "scary", label: "Scary fact", emoji: "😱", line: "A true fact that stings" },
  { id: "emotional", label: "Emotional", emoji: "🥹", line: "Warm, personal, a feeling" },
  { id: "premium", label: "Premium", emoji: "✨", line: "Calm, confident, luxe" },
  { id: "desi", label: "Desi relatable", emoji: "🇮🇳", line: "Family, chai, Indian life" },
] as const;
export type CmAngle = {
  name: string; insight: string; stage: "tofu" | "mofu" | "bofu";
  hooks: string[]; primaryShort: string; primaryLong: string; headlines: string[];
  description: string; cta: string; visual: string; format: string; formatName: string;
};
export type CmResult = { understood: string; gap: string; competitors: { name: string; angle: string }[]; angles: CmAngle[]; sources: Src[]; searches: string[]; offline?: boolean };

export type Segment = {
  name: string; emoji: string; who: string; size: "niche" | "medium" | "broad";
  pains: string[]; desires: string[]; moments: string[]; objections: string[]; words: string[];
  hangouts: string[]; interests: string[]; angle: string; hook: string;
  why?: string;                                        // what in reviews/searches points to this group
  setup?: { age: string; gender: string; places: string }; // a Meta targeting starting point
  format?: string; formatName?: string;                // the burrow format that suits them
};
export type AudienceResult = { category: string; segments: Segment[]; avoid: string[]; competitors: { name: string; targets: string }[]; sources: Src[]; searches: string[]; offline?: boolean };

export const BOARD_FONTS = ["Bricolage Grotesque", "Archivo Black", "Anton", "Bebas Neue", "Syne", "Space Grotesk", "DM Serif Display", "Playfair Display", "Fraunces", "Instrument Serif", "Cormorant Garamond", "Libre Caslon Text", "Inter", "DM Sans", "Manrope", "Work Sans", "Poppins", "Outfit", "Caveat", "Permanent Marker", "Shrikhand", "Yeseva One", "Baloo 2", "Courier Prime"];
export type Board = {
  read: string; mood: string[]; palette: { hex: string; name: string; role: string }[];
  headFont: string; headWhy: string; bodyFont: string; bodyWhy: string; sample: string;
  lighting: string; composition: string; background: string; props: string[]; textures: string[];
  shots: { title: string; idea: string }[]; dos: string[]; donts: string[]; prompt: string;
};

export const AV_BRANCHES = [
  { id: "day", title: "Their day", emoji: "☀️", color: "#FFE07A" },
  { id: "goals", title: "Goals & dreams", emoji: "🌈", color: "#D6F5E3" },
  { id: "fears", title: "Fears & frustrations", emoji: "😣", color: "#FFD6D9" },
  { id: "objections", title: "Why they'd say no", emoji: "🙅", color: "#FFE9B8" },
  { id: "online", title: "Where they hang out", emoji: "📱", color: "#CFEFFF" },
  { id: "words", title: "Words they use", emoji: "💬", color: "#E4DCFF" },
  { id: "triggers", title: "What makes them buy", emoji: "🛒", color: "#E6FF8A" },
  { id: "trust", title: "What they trust", emoji: "🤝", color: "#FFD6C2" },
] as const;
export type Avatar = { name: string; age: string; city: string; job: string; line: string; quote: string; emoji: string };
export type AvatarOne = { kind: string; why: string; avatar: Avatar; branches: Record<string, { items: string[]; hooks: string[] }> };
// 3–4 different buyers for the same product (the one they named first), each with a full map
export type AvatarResult = { avatars: AvatarOne[]; sources: Src[]; searches: string[]; offline?: boolean };

export type GuideWeek = { title: string; goal: string; budget: string; actions: string[]; watch: string[] };
export type GuideResult = {
  summary: string; works: string[]; watchOuts: string[];
  setup: { objective: string; structure: string; split: string; audience: string; placements: string };
  weeks: GuideWeek[]; creatives: { format: string; angle: string; why: string; template: string }[];
  kill: string[]; scale: string[]; mistakes: string[]; compliance: string[]; checklist: string[];
  sources: Src[]; searches: string[]; offline?: boolean;
};
