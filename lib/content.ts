// All the website copy lives here. Edit words in this file; the page updates.

export type Lang = "hinglish" | "en" | "hi";
export type Stage = "tofu" | "mofu" | "bofu";
export type Vibe = "safe" | "spicy" | "wild";

export const colors = {
  orange: "#E04E14",
  cream: "#FFF1DE",
  red: "#B3121F",
  ink: "#141110",
  white: "#FFFFFF",
  grey: "#E4D5C8",
};

export const nav = [
  { label: "Templates", href: "/templates" },
  { label: "Anti-sameness", href: "#sameness" },
  { label: "For designers", href: "#designers" },
  { label: "Pricing", href: "#pricing" },
];

export const headlines: Record<Lang, { before: string; strike: string; after: string }> = {
  hinglish: { before: "ADS JO SAB ", strike: "JAISE", after: " AAP JAISE DIKHEIN." },
  en: { before: "ADS THAT LOOK ", strike: "AI-MADE", after: " LIKE YOU MADE THEM." },
  hi: { before: "ऐसे ऐड जो ", strike: "एआई", after: " जैसे न लगें।" },
};

export const heroSticker = "fixed it";
export const heroCta = "Make my statics →";

export const ribbon =
  "NO AI SLOP • COD READY • HINGLISH BHI • TOFU MOFU BOFU • GIFS UP TO 10s • ";

export const langOptions: { id: Lang; label: string }[] = [
  { id: "hinglish", label: "Hinglish" },
  { id: "en", label: "English" },
  { id: "hi", label: "हिंदी" },
];

export const marquee = ribbon;

export const manifestoText =
  "AI made every ad look the same. We think your brand deserves better. So we built a studio that mixes proven formats with your brand's own taste, checks every batch for sameness, and hands your designer layers, not slop.";

export const manifestoMarks = ["look the same", "your brand's own taste", "not slop"];

export const showcaseTitle = "FRESH OUT OF THE OVEN";

export const breatherLine = "WE COULD KEEP GOING…";

export const funnelTitle = "HOW AN AD GETS MADE";

export const deckTitle = "APPARENTLY, EVERY AD IS DIFFERENT.";

export const footerTitle = "WANT TO MAKE SOME ADS?";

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
  { tag: "TOFU · problem", text: "Dry skin ka drama khatam.", bg: colors.red, fg: colors.cream, rot: "-2deg", size: 34 },
  { tag: "MOFU · proof", text: "3 ingredients. 0 nonsense.", bg: colors.ink, fg: colors.cream, rot: "1.5deg", size: 34 },
  { tag: "BOFU · offer", text: "Buy 2 Get 1. Sirf aaj.", bg: colors.orange, fg: colors.ink, rot: "-1deg", size: 40 },
];

export const stages: { id: Stage; name: string; mood: string }[] = [
  { id: "tofu", name: "TOFU", mood: "Stranger → \"arre, yeh kya hai?\"" },
  { id: "mofu", name: "MOFU", mood: "Curious → \"acha, aur batao\"" },
  { id: "bofu", name: "BOFU", mood: "Ready → \"add to cart\"" },
];

export type Template = { name: string; ad: string; why: string; bg: string; fg: string };

export const templates: Record<Stage, Template[]> = {
  tofu: [
    { name: "Problem call-out", ad: "Dry skin ka drama khatam.", why: "Names the pain in four words. Thumbs stop for problems they have.", bg: colors.cream, fg: colors.ink },
    { name: "Us vs them", ad: "Regular serum vs. ours. No contest.", why: "Contrast reads in half a second, even on mute, even half-asleep.", bg: colors.ink, fg: colors.cream },
    { name: "Founder note", ad: "\"Maine yeh apni maa ke liye banaya.\"", why: "A face and a story earn trust from a stranger faster than any discount.", bg: colors.orange, fg: colors.ink },
  ],
  mofu: [
    { name: "Ingredient spotlight", ad: "3 ingredients. 0 nonsense.", why: "Gives the curious proof they can scan in two seconds.", bg: colors.cream, fg: colors.ink },
    { name: "Review, blown up", ad: "Your best review, in giant letters.", why: "Real customer words beat brand claims. Always.", bg: colors.red, fg: colors.cream },
    { name: "How it works", ad: "Lagao. Ruko. Glow.", why: "Three beats remove the \"but how?\" doubt before it starts.", bg: colors.ink, fg: colors.cream },
  ],
  bofu: [
    { name: "Offer stack", ad: "Buy 2 Get 1. Sirf aaj.", why: "A clear deal plus a deadline turns \"later\" into \"now\".", bg: colors.orange, fg: colors.ink },
    { name: "COD trust", ad: "COD available. Darr kis baat ka?", why: "Removes the biggest first-order fear for Indian shoppers.", bg: colors.cream, fg: colors.ink },
    { name: "Price drop", ad: "₹799 → ₹499. Seriously.", why: "The strike-through does the selling. You just show up.", bg: colors.ink, fg: colors.orange },
  ],
};

export const vibeOptions: { id: Vibe; label: string }[] = [
  { id: "safe", label: "Safe" },
  { id: "spicy", label: "Spicy" },
  { id: "wild", label: "Full Wild" },
];

export const vibes: Record<Vibe, AdCard> = {
  safe: { tag: "Safe", text: "Glow serum. Clinically gentle.", bg: colors.cream, fg: colors.ink, rot: "0deg", size: 44 },
  spicy: { tag: "Spicy", text: "Glow karo. Show karo.", bg: colors.orange, fg: colors.ink, rot: "-2deg", size: 58 },
  wild: { tag: "Wild", text: "GLOW. OR GO HOME.", bg: colors.ink, fg: colors.cream, rot: "3deg", size: 72 },
};

export const steps = [
  { num: "01", color: colors.red, title: "Paste your website", body: "We pull your logo, colours, fonts, products and prices. Brand kit ready before your chai cools." },
  { num: "02", color: colors.orange, title: "Pick funnel + vibe", body: "TOFU, MOFU or BOFU. English, हिंदी or Hinglish. Safe or full Wild." },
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
  { name: "Free", price: "₹0", per: "/month", desc: "10 ads a month. 1 brand. Perfect for \"pehle try karte hain\".", cta: "Start free", bg: colors.cream },
  { name: "Creator", price: "₹499", per: "/month", desc: "100 ads, GIFs included, 1 brand. Less than one designer revision.", cta: "Go Creator", bg: colors.cream },
  { name: "Studio", price: "₹1,499", per: "/month", desc: "400 ads, 3 brands, layered export. For designers and small agencies.", cta: "Go Studio", bg: colors.orange },
];

// ── /make: the static maker chat ──
export const makeCopy = {
  badge: "Static maker",
  hello: "Hi! Let's cook statics that look like YOUR brand. Four quick steps, then you download.",
  refIntro: "You picked this winner in Burrow. We'll keep its angle and layout, never its words or images.",
  refGo: "Use this angle →",
  refYes: "Yes, remix this angle",
  siteAsk: "Paste your website. I'll read your colours, fonts, logo and tone.",
  reading: (s: string) => `Reading ${s}…`,
  kitFound: "Here's your brand kit. Tap a colour to change it.",
  kitManual: "I couldn't read the site, so set your colours here.",
  kitOk: "Looks right ✓",
  kitRetry: "Try another link",
  kitYes: "Looks right",
  productAsk: "Which product are we cooking?",
  upload: "+ Add product photo",
  pName: "Product name",
  pPrice: "Price ₹",
  pWas: "Old price ₹ (optional)",
  pAbout: "One line about it (optional)",
  trustAsk: "What's true for your store? (only tick what's real)",
  productOk: "Next →",
  offerAsk: "Any offer? And how spicy should it be?",
  noOffer: "No offer",
  offerOwn: "Or type your own offer",
  vibeAsk: "Kitna masala?",
  vibes: { safe: "Safe", spicy: "Spicy 🌶️", wild: "Full wild 🔥" },
  langs: { en: "English", hl: "Hinglish", hi: "हिंदी" },
  cook: "Cook my statics 🍳",
  cooking: "Cooking 3 versions in 3 sizes…",
  doneIntro: "Fresh out of the oven! Edit any text, switch sizes, then download.",
  angles: { remix: "1 · Winning angle remix", offer: "2 · Offer-led", trust: "3 · Trust & COD" },
  download: "Download",
  edit: "Edit text",
  doneEdit: "Done",
  caption: "Copy caption",
  downloadAll: "Download all 3",
  reshuffle: "Shuffle colours",
  another: "Another product",
  engineA: "Made in your browser from your brand kit. Free. AI scenes are coming as an upgrade.",
  engineB: "Backgrounds by AI; text, price, logo and product drawn by us.",
};
