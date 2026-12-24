// Every free tool, in the order the hub shows them. `live: false` shows as "coming soon".
export type ToolInfo = { slug: string; name: string; emoji: string; blurb: string; color: string; live: boolean; ai?: boolean };

export const TOOLS: ToolInfo[] = [
  { slug: "hook-generator", name: "Ad hook generator", emoji: "🪝", blurb: "Researches your competitors on Google first, then writes hooks that say what they don't.", color: "#FFC2E2", live: true, ai: true },
  { slug: "roas-calculator", name: "Break-even ROAS & budget", emoji: "🧮", blurb: "Your real break-even ROAS with COD and RTO, plus how much to spend on a new ad account.", color: "#E6FF8A", live: true },
  { slug: "creative-machine", name: "Creative strategy machine", emoji: "🎰", blurb: "Product in, a full creative plan out: angles, hooks, primary text and headlines in the mood you pick.", color: "#FFE07A", live: false, ai: true },
  { slug: "audience-generator", name: "Target audience generator", emoji: "🎯", blurb: "Who really buys products like yours, researched from reviews, Reddit and competitors.", color: "#CFEFFF", live: false, ai: true },
  { slug: "moodboard", name: "Ad mood board generator", emoji: "🎨", blurb: "Upload one ad, get a mood board for your product: palette, type, props, light and shot ideas.", color: "#FFD6C2", live: false, ai: true },
  { slug: "avatar-map", name: "Customer avatar mind map", emoji: "🧠", blurb: "Your ideal buyer mapped out: their day, fears, desires, objections and the words they use.", color: "#E4DCFF", live: false, ai: true },
  { slug: "beginner-guide", name: "Ads guide for your niche", emoji: "🧭", blurb: "A step-by-step plan for your first Meta ads, written for your category in India.", color: "#D6F5E3", live: false, ai: true },
  { slug: "discount-calculator", name: "Discount line maker", emoji: "🏷️", blurb: "Your MRP and sale price, turned into offer lines for your ad.", color: "#FFF1B8", live: true },
  { slug: "ad-sizes", name: "Meta ad sizes", emoji: "📐", blurb: "The three sizes every ad needs, and where to keep your words safe.", color: "#EDE7E2", live: true },
];
export const toolBySlug = (s: string) => TOOLS.find((t) => t.slug === s)!;
