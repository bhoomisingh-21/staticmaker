// Every free tool, in the order the hub shows them. `live: false` shows as "coming soon". `who` is who it's made for.
export type ToolIcon = "hook" | "calc" | "angles" | "people" | "grid" | "map" | "plan" | "tag" | "pen";
export type ToolInfo = { slug: string; name: string; who: string; icon: ToolIcon; color: string; group: "research" | "numbers" | "plan"; blurb: string; live: boolean; ai?: boolean };

export const TOOLS: ToolInfo[] = [
  { slug: "roas-calculator", name: "Break-even ROAS & CAC", who: "For founders", icon: "calc", color: "#D7FF3A", group: "numbers", blurb: "The ROAS and CAC you need to not lose money, with GST, COD and RTO counted.", live: true },
  { slug: "ad-copy-generator", name: "Primary text & headline generator", who: "For copywriters and media buyers", icon: "pen", color: "#FF8CC6", group: "research", blurb: "4 full Meta ads and 10 headlines, previewed like a real feed ad. Write more any time.", live: true, ai: true },
  { slug: "hook-generator", name: "Ad hook generator", who: "For video editors and creators", icon: "hook", color: "#5CC8FF", group: "research", blurb: "Looks up your competitors first, then writes 12 hooks that say what they don't.", live: true, ai: true },
  { slug: "creative-machine", name: "Creative strategy machine", who: "For creative strategists", icon: "angles", color: "#FFC21A", group: "research", blurb: "Three full ad angles: hooks, primary text, headlines and what the ad should show.", live: true, ai: true },
  { slug: "audience-generator", name: "Target audience generator", who: "For media buyers", icon: "people", color: "#7FE3AE", group: "research", blurb: "Four kinds of people who buy products like yours, with a Meta setup for each.", live: true, ai: true },
  { slug: "avatar-map", name: "Customer avatar map", who: "For brand managers", icon: "map", color: "#BBA6FF", group: "research", blurb: "Four buyers mapped out: their day, fears, objections and the words they use.", live: true, ai: true },
  { slug: "moodboard", name: "Ad mood board generator", who: "For designers and photographers", icon: "grid", color: "#FFB199", group: "plan", blurb: "Six photoshoot directions for your real product, nine photos each.", live: true },
  { slug: "beginner-guide", name: "First month ads plan", who: "For first-time advertisers", icon: "plan", color: "#FF7A3D", group: "plan", blurb: "A week-by-week Meta ads plan for your category, budget and price.", live: true, ai: true },
];
export const toolBySlug = (s: string) => TOOLS.find((t) => t.slug === s)!;
