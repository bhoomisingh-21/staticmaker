// All the website copy lives here. Edit words in this file; the page updates.

export type Lang = "hinglish" | "en" | "hi";
export type Stage = "tofu" | "mofu" | "bofu";
export type Vibe = "safe" | "spicy" | "wild";

export const colors = {
  orange: "#D83B08",
  orangeHot: "#F04A0B",
  orangeDeep: "#B92D05",
  cherry: "#C2185B",
  raspberry: "#9E124F",
  cream: "#FBE8D4",
  ivory: "#FFF4E8",
  espresso: "#24120F",
  white: "#FFFFFF",
  grey: "#E8D5C4",
};

export const nav = [
  { label: "Templates", href: "#funnel" },
  { label: "Anti-sameness", href: "#sameness" },
  { label: "For designers", href: "#designers" },
  { label: "Pricing", href: "#pricing" },
];

export const headlines: Record<Lang, string> = {
  hinglish: "Ads jo scroll rok dein. Aur sale chala dein.",
  en: "Statics so good, your competitors will screenshot them.",
  hi: "ऐसे ऐड, जो स्क्रॉल रोक दें। और सेल चला दें।",
};

export const langOptions: { id: Lang; label: string }[] = [
  { id: "hinglish", label: "Hinglish" },
  { id: "en", label: "English" },
  { id: "hi", label: "हिंदी" },
];

export const marquee =
  "TOFU ✦ MOFU ✦ BOFU ✦ COD-ready ✦ Diwali-ready ✦ हिंदी में भी ✦ GIFs up to 10s ✦ Designer-friendly layers ✦";

export type AdCard = { tag?: string; text: string; bg: string; fg: string; rot?: string; size?: number };

export const genericCard: AdCard = {
  tag: "Generic AI",
  text: "Glow Serum. Shop now.",
  bg: colors.grey,
  fg: "#555555",
  rot: "0deg",
  size: 30,
};

export const diverseCards: AdCard[] = [
  { tag: "TOFU · problem", text: "Dry skin ka drama khatam.", bg: colors.cherry, fg: colors.ivory, rot: "-2deg", size: 34 },
  { tag: "MOFU · proof", text: "3 ingredients. 0 nonsense.", bg: colors.espresso, fg: colors.ivory, rot: "1.5deg", size: 34 },
  { tag: "BOFU · offer", text: "Buy 2 Get 1. Sirf aaj.", bg: colors.orangeHot, fg: colors.espresso, rot: "-1deg", size: 40 },
];

export const stages: { id: Stage; name: string; mood: string }[] = [
  { id: "tofu", name: "TOFU", mood: "Stranger → \"arre, yeh kya hai?\"" },
  { id: "mofu", name: "MOFU", mood: "Curious → \"acha, aur batao\"" },
  { id: "bofu", name: "BOFU", mood: "Ready → \"add to cart\"" },
];

export type Template = { name: string; ad: string; why: string; bg: string; fg: string };

export const templates: Record<Stage, Template[]> = {
  tofu: [
    { name: "Problem call-out", ad: "Dry skin ka drama khatam.", why: "Names the pain in four words. Thumbs stop for problems they have.", bg: colors.cream, fg: colors.espresso },
    { name: "Us vs them", ad: "Regular serum vs. ours. No contest.", why: "Contrast reads in half a second, even on mute, even half-asleep.", bg: colors.espresso, fg: colors.ivory },
    { name: "Founder note", ad: "\"Maine yeh apni maa ke liye banaya.\"", why: "A face and a story earn trust from a stranger faster than any discount.", bg: colors.orangeHot, fg: colors.espresso },
  ],
  mofu: [
    { name: "Ingredient spotlight", ad: "3 ingredients. 0 nonsense.", why: "Gives the curious proof they can scan in two seconds.", bg: colors.ivory, fg: colors.espresso },
    { name: "Review, blown up", ad: "Your best review, in giant letters.", why: "Real customer words beat brand claims. Always.", bg: colors.cherry, fg: colors.ivory },
    { name: "How it works", ad: "Lagao. Ruko. Glow.", why: "Three beats remove the \"but how?\" doubt before it starts.", bg: colors.espresso, fg: colors.ivory },
  ],
  bofu: [
    { name: "Offer stack", ad: "Buy 2 Get 1. Sirf aaj.", why: "A clear deal plus a deadline turns \"later\" into \"now\".", bg: colors.orangeHot, fg: colors.espresso },
    { name: "COD trust", ad: "COD available. Darr kis baat ka?", why: "Removes the biggest first-order fear for Indian shoppers.", bg: colors.ivory, fg: colors.espresso },
    { name: "Price drop", ad: "₹799 → ₹499. Seriously.", why: "The strike-through does the selling. You just show up.", bg: colors.espresso, fg: colors.orangeHot },
  ],
};

export const vibeOptions: { id: Vibe; label: string }[] = [
  { id: "safe", label: "Safe" },
  { id: "spicy", label: "Spicy" },
  { id: "wild", label: "Full Wild" },
];

export const vibes: Record<Vibe, AdCard> = {
  safe: { tag: "Safe", text: "Glow serum. Clinically gentle.", bg: colors.ivory, fg: colors.espresso, rot: "0deg", size: 44 },
  spicy: { tag: "Spicy", text: "Glow karo. Show karo.", bg: colors.orangeHot, fg: colors.espresso, rot: "-2deg", size: 58 },
  wild: { tag: "Wild", text: "GLOW. OR GO HOME.", bg: colors.espresso, fg: colors.cream, rot: "3deg", size: 72 },
};

export const steps = [
  { num: "01", color: colors.cherry, title: "Paste your website", body: "We pull your logo, colours, fonts, products and prices. Brand kit ready before your chai cools." },
  { num: "02", color: colors.orangeHot, title: "Pick funnel + vibe", body: "TOFU, MOFU or BOFU. English, हिंदी or Hinglish. Safe or full Wild." },
  { num: "03", color: colors.cream, title: "Download statics + GIFs", body: "1:1, 4:5, 9:16 in one go. GIFs up to 10 seconds. Layers included for your designer." },
];

export const designerFeatures = [
  { title: "Editable layers", body: "Text, product, logo, background. Finish it your way." },
  { title: "\"Why this ad\" card", body: "Funnel stage, angle, persona. Pitch it to the founder in one line." },
  { title: "Brand memory", body: "Learns from your edits. Every brand drifts toward its own style." },
  { title: "Real product, always", body: "We never redraw your product. Labels stay labels." },
];

export const introOneLiners = [
  "Whipping up scroll-stopping creatives!",
  "A little creativity, a lot of conversions. Let's go!",
  "Scroll rukega. Sale hogi. Chalo!",
];

export const introFinale = {
  kicker: "makestatics · new batch",
  headline: "Ads that stop the scroll.",
  badge: "Made in 4 sec",
  cta: "Let's cook",
};

export const plans = [
  { name: "Free", price: "₹0", per: "/month", desc: "10 ads a month. 1 brand. Perfect for \"pehle try karte hain\".", cta: "Start free", bg: colors.ivory },
  { name: "Creator", price: "₹499", per: "/month", desc: "100 ads, GIFs included, 1 brand. Less than one designer revision.", cta: "Go Creator", bg: colors.cream },
  { name: "Studio", price: "₹1,499", per: "/month", desc: "400 ads, 3 brands, layered export. For designers and small agencies.", cta: "Go Studio", bg: colors.orangeHot },
];
