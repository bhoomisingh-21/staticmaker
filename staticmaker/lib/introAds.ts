// Intro moodboard cards. Made-up brands only. Copy can be tuned here.

export type IntroFormat = "1:1" | "4:5" | "9:16";

export type IntroProduct =
  | "bottle"
  | "jar"
  | "sneaker"
  | "tshirt"
  | "phone"
  | "coffee-cup"
  | "lipstick"
  | "headphones";

export type IntroLayout =
  | "product-hero"
  | "sale-banner"
  | "diagonal-split"
  | "lifestyle"
  | "ingredient-callout"
  | "spec-grid"
  | "typography-only"
  | "offer-stack"
  | "minimal"
  | "festive"
  | "before-after"
  | "meme-style";

export type IntroAd = {
  id: string;
  format: IntroFormat;
  category: string;
  style: string;
  bg: string;
  fg: string;
  accent: string;
  border: string;
  headline: string;
  subline?: string;
  badge?: string;
  price?: string;
  cta: string;
  product: IntroProduct;
  layout: IntroLayout;
  brand: string;
  notes?: string[];
};

export type Scatter = {
  x: number;
  y: number;
  rot: number;
  scale: number;
  spin: number;
  delay: number;
  stiffness: number;
  damping: number;
};

export const introAds: IntroAd[] = [
  {
    id: "glow",
    format: "4:5",
    category: "Skincare",
    style: "clean white, soft pink",
    bg: "#FFFFFF",
    fg: "#0E0E0E",
    accent: "#FF8AC4",
    border: "#E4C9D6",
    headline: "Glow without the drama.",
    badge: "New",
    cta: "Shop now",
    product: "bottle",
    layout: "product-hero",
    brand: "glowe",
  },
  {
    id: "flat",
    format: "1:1",
    category: "Fashion",
    style: "black + lime, huge type",
    bg: "#0E0E0E",
    fg: "#D9FF3F",
    accent: "#D9FF3F",
    border: "#000000",
    headline: "FLAT 50% OFF",
    subline: "End of season sale",
    cta: "Shop the sale",
    product: "tshirt",
    layout: "sale-banner",
    brand: "strydr",
  },
  {
    id: "city",
    format: "4:5",
    category: "Sneakers",
    style: "orange/ink, dynamic angle",
    bg: "#0E0E0E",
    fg: "#FFFFFF",
    accent: "#FF6A1A",
    border: "#9A3412",
    headline: "Run your city.",
    price: "₹2,999",
    cta: "Cop the pair",
    product: "sneaker",
    layout: "diagonal-split",
    brand: "dashly",
  },
  {
    id: "monday",
    format: "4:5",
    category: "Coffee",
    style: "warm brown/cream",
    bg: "#F6E6D4",
    fg: "#4A2A1A",
    accent: "#C4622D",
    border: "#D9C2A8",
    headline: "Monday, handled.",
    cta: "Order now",
    product: "coffee-cup",
    layout: "lifestyle",
    brand: "brewly",
  },
  {
    id: "pura",
    format: "1:1",
    category: "Supplements",
    style: "mint green, labels pointing at product",
    bg: "#D7F5E3",
    fg: "#12382C",
    accent: "#1F8A5B",
    border: "#B5DCC8",
    headline: "3 ingredients. 0 nonsense.",
    cta: "See the label",
    product: "jar",
    layout: "ingredient-callout",
    brand: "pura",
    notes: ["Ashwa", "Zinc", "B12"],
  },
  {
    id: "battery",
    format: "9:16",
    category: "Electronics",
    style: "dark navy, blue glow",
    bg: "#0B1B3A",
    fg: "#E7F2FF",
    accent: "#4CC3FF",
    border: "#071226",
    headline: "40 hrs battery. Seriously.",
    price: "₹1,499",
    cta: "Buy now",
    product: "headphones",
    layout: "spec-grid",
    brand: "soniq",
    notes: ["40 hrs", "ANC", "USB-C"],
  },
  {
    id: "bold",
    format: "1:1",
    category: "Beauty",
    style: "hot pink, giant serif word",
    bg: "#FF5FAE",
    fg: "#0E0E0E",
    accent: "#FFFFFF",
    border: "#E23D96",
    headline: "Bold.",
    subline: "Lipstick that stays",
    cta: "Get the shade",
    product: "lipstick",
    layout: "typography-only",
    brand: "viva",
  },
  {
    id: "bogo",
    format: "4:5",
    category: "D2C India",
    style: "yellow + black",
    bg: "#FFE14A",
    fg: "#0E0E0E",
    accent: "#0E0E0E",
    border: "#D6BE22",
    headline: "Buy 2 Get 1",
    badge: "COD available",
    cta: "Add to bag",
    product: "jar",
    layout: "offer-stack",
    brand: "namma",
  },
  {
    id: "haven",
    format: "4:5",
    category: "Home",
    style: "beige, lots of space",
    bg: "#F3EDE4",
    fg: "#2C2824",
    accent: "#C8B6A4",
    border: "#DDD2C6",
    headline: "Less clutter. More calm.",
    cta: "Shop haven",
    product: "jar",
    layout: "minimal",
    brand: "haven",
  },
  {
    id: "mitho",
    format: "1:1",
    category: "Food",
    style: "deep red + gold",
    bg: "#7A1028",
    fg: "#F8E7B0",
    accent: "#E6C15A",
    border: "#4C0918",
    headline: "Diwali boxes are here",
    badge: "Limited",
    cta: "Order a box",
    product: "jar",
    layout: "festive",
    brand: "mitho",
  },
  {
    id: "repz",
    format: "4:5",
    category: "Fitness",
    style: "grey vs. lime",
    bg: "#FFFFFF",
    fg: "#0E0E0E",
    accent: "#D9FF3F",
    border: "#C8C8C8",
    headline: "Week 1 → Week 8",
    cta: "Start today",
    product: "bottle",
    layout: "before-after",
    brand: "repz",
  },
  {
    id: "drama",
    format: "1:1",
    category: "Hinglish",
    style: "white + black outline, sticker",
    bg: "#FFFFFF",
    fg: "#0E0E0E",
    accent: "#FF5FAE",
    border: "#0E0E0E",
    headline: "Dry skin ka drama khatam.",
    badge: "Hinglish",
    cta: "Try saaf",
    product: "phone",
    layout: "meme-style",
    brand: "saaf",
  },
];

/** Varied subset for narrow screens: colour, category and layout all differ. */
export const mobileAdIds = ["glow", "flat", "city", "monday", "battery", "bogo", "drama"];

const springs = [
  { delay: 0, stiffness: 132, damping: 16 },
  { delay: 0.05, stiffness: 168, damping: 18 },
  { delay: 0.11, stiffness: 150, damping: 15 },
  { delay: 0.16, stiffness: 176, damping: 19 },
  { delay: 0.24, stiffness: 124, damping: 14 },
  { delay: 0.29, stiffness: 160, damping: 17 },
  { delay: 0.37, stiffness: 144, damping: 20 },
  { delay: 0.43, stiffness: 172, damping: 15 },
  { delay: 0.51, stiffness: 138, damping: 18 },
  { delay: 0.56, stiffness: 156, damping: 16 },
  { delay: 0.64, stiffness: 128, damping: 19 },
  { delay: 0.73, stiffness: 164, damping: 14 },
];

/** Landing spots around the workspace. spin is the off-screen start rotation. */
const desktopScatter: Omit<Scatter, "delay" | "stiffness" | "damping">[] = [
  { x: -250, y: -150, rot: -8, scale: 0.78, spin: -32 },
  { x: 230, y: -170, rot: 7, scale: 0.66, spin: 24 },
  { x: -220, y: 175, rot: 5, scale: 0.72, spin: -18 },
  { x: 200, y: 185, rot: -7, scale: 0.64, spin: 30 },
  { x: -310, y: 30, rot: 12, scale: 0.58, spin: -26 },
  { x: 300, y: 16, rot: -11, scale: 0.7, spin: 18 },
  { x: 16, y: -220, rot: 4, scale: 0.62, spin: -14 },
  { x: -78, y: 24, rot: -4, scale: 0.55, spin: 22 },
  { x: 248, y: 78, rot: 9, scale: 0.68, spin: -34 },
  { x: -150, y: -220, rot: -13, scale: 0.6, spin: 16 },
  { x: 36, y: 200, rot: 6, scale: 0.74, spin: -22 },
  { x: 96, y: -28, rot: -6, scale: 0.8, spin: 28 },
];

const mobileScatter: Omit<Scatter, "delay" | "stiffness" | "damping">[] = [
  { x: -92, y: -118, rot: -8, scale: 0.84, spin: -28 },
  { x: 102, y: -96, rot: 7, scale: 0.74, spin: 22 },
  { x: -108, y: 92, rot: 6, scale: 0.7, spin: -16 },
  { x: 96, y: 108, rot: -8, scale: 0.76, spin: 26 },
  { x: 8, y: -18, rot: 4, scale: 0.62, spin: -20 },
  { x: -36, y: 36, rot: -5, scale: 0.68, spin: 14 },
  { x: 72, y: -8, rot: 9, scale: 0.64, spin: 30 },
];

export function adsForViewport(mobile: boolean): IntroAd[] {
  if (!mobile) return introAds;
  const byId = new Map(introAds.map((ad) => [ad.id, ad]));
  return mobileAdIds.map((id) => byId.get(id)!);
}

export function flightFor(index: number, mobile: boolean): Scatter {
  const spot = (mobile ? mobileScatter : desktopScatter)[index];
  const spring = springs[index % springs.length];
  return { ...spot, ...spring };
}
