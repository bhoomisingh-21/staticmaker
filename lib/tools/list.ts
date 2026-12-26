// Every free tool, in the order the hub shows them. `live: false` shows as "coming soon".
export type ToolIcon = "hook" | "calc" | "angles" | "people" | "grid" | "map" | "plan" | "tag";
export type ToolInfo = { slug: string; name: string; icon: ToolIcon; color: string; group: "research" | "numbers" | "plan"; blurb: string; live: boolean; ai?: boolean };

export const TOOLS: ToolInfo[] = [
  { slug: "roas-calculator", name: "Break-even ROAS & CAC", icon: "calc", color: "#D7FF3A", group: "numbers", blurb: "The ROAS and CAC you need to not lose money, with GST, COD and RTO counted.", live: true },
  { slug: "discount-calculator", name: "Discount line maker", icon: "tag", color: "#FF8CC6", group: "numbers", blurb: "Your MRP and sale price, turned into offer lines that are actually true.", live: true },
  { slug: "hook-generator", name: "Ad hook generator", icon: "hook", color: "#5CC8FF", group: "research", blurb: "Looks up your competitors first, then writes 12 hooks that say what they don't.", live: true, ai: true },
  { slug: "creative-machine", name: "Creative strategy machine", icon: "angles", color: "#FFC21A", group: "research", blurb: "Three full ad angles: hooks, primary text, headlines and what the ad should show.", live: true, ai: true },
  { slug: "audience-generator", name: "Target audience generator", icon: "people", color: "#7FE3AE", group: "research", blurb: "Four kinds of people who buy products like yours, with a Meta setup for each.", live: true, ai: true },
  { slug: "avatar-map", name: "Customer avatar map", icon: "map", color: "#BBA6FF", group: "research", blurb: "Four buyers mapped out: their day, fears, objections and the words they use.", live: true, ai: true },
  { slug: "moodboard", name: "Ad mood board generator", icon: "grid", color: "#FFB199", group: "plan", blurb: "Six photoshoot directions for your real product, nine photos each.", live: true },
  { slug: "beginner-guide", name: "First month ads plan", icon: "plan", color: "#FF7A3D", group: "plan", blurb: "A week-by-week Meta ads plan for your category, budget and price.", live: true, ai: true },
];
export const toolBySlug = (s: string) => TOOLS.find((t) => t.slug === s)!;
