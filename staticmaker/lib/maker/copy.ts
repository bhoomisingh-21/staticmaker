// Built-in ad copy (no AI needed). Uses only what the user gave us: product, price, offer,
// trust points they ticked. Never invents numbers, reviews or claims.
export type Lang = "en" | "hl" | "hi";
export type Vibe = "safe" | "spicy" | "wild";
export type AdKey = "remix" | "offer" | "trust";
export type AdCopy = { headline: string; sub: string; badge: string; cta: string; primary: string; why: string };
export type CopyInput = {
  product: { name: string; price: number | null; was: number | null; about: string };
  offer: string; trust: string[]; lang: Lang; vibe: Vibe;
  ref?: { headline?: string; angle?: string; hook?: string; brand?: string } | null;
  brand: { name: string; voiceLine?: string };
};

const rupee = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export function offerLabel(offer: string, price: number | null, was: number | null): string {
  const o = (offer || "").trim();
  let m = o.match(/(\d{1,2})\s?%/); if (m) return `${m[1]}% OFF`;
  m = o.match(/buy\s?(\d)\s?get\s?(\d)/i); if (m) return `BUY ${m[1]} GET ${m[2]}`;
  m = o.match(/₹\s?([\d,]+)\s*off/i); if (m) return `₹${m[1]} OFF`;
  if (/free gift/i.test(o)) return "FREE GIFT";
  if (o && !/^none$/i.test(o)) return o.toUpperCase().slice(0, 18);
  if (price && was && was > price) return `${Math.round((1 - price / was) * 100)}% OFF`; // true, from their own store prices
  return "";
}
const pick = <T,>(arr: T[], vibe: Vibe) => arr[vibe === "safe" ? 0 : vibe === "spicy" ? 1 : 2] ?? arr[0];

export function writeCopy(i: CopyInput): Record<AdKey, AdCopy> {
  const p = i.product.name, about = (i.product.about || i.brand.voiceLine || "").replace(/\s+/g, " ").trim().slice(0, 70);
  const deal = offerLabel(i.offer, i.product.price, i.product.was);
  const cod = i.trust.some((t) => /cod|cash on delivery/i.test(t));
  const price = i.product.price ? rupee(i.product.price) : "";
  const L = i.lang;
  const cta = L === "hi" ? (cod ? "अभी ऑर्डर करें" : "अभी देखें") : L === "hl" ? (cod ? "Abhi order karo" : "Abhi dekho") : cod ? "Order now" : "Shop now";

  const remix: AdCopy = {
    headline: L === "hi" ? pick([`मिलिए ${p} से`, `${p}: आपका नया फ़ेवरेट`, `${p}. बस.`], i.vibe)
      : L === "hl" ? pick([`Milo ${p} se`, `Naya favourite: ${p}`, `${p}. Bas.`], i.vibe)
      : pick([`Meet ${p}.`, `Your new favourite: ${p}`, `${p}. That's it.`], i.vibe),
    sub: about || (L === "hi" ? "रोज़ के लिए, आपके लिए।" : L === "hl" ? "Roz ke liye, aapke liye." : "Made for your everyday."),
    badge: deal, cta,
    primary: `${p}${about ? ": " + about : ""}.${deal ? " " + deal + "." : ""}${i.trust.length ? " " + i.trust.join(" · ") + "." : ""} ${L === "en" ? "Tap to shop." : L === "hl" ? "Tap karo, order karo." : "अभी ऑर्डर करें।"}`.trim(),
    why: i.ref && (i.ref.headline || i.ref.angle) ? `Same angle and layout as the winning ad you picked${i.ref.brand ? " from " + i.ref.brand : ""}, rebuilt for your product.` : "Product-first layout: big, clear product with one simple line. A safe starting point for cold audiences.",
  };
  const offer: AdCopy = {
    headline: deal || (price ? (L === "hi" ? `सिर्फ़ ${price} में` : L === "hl" ? `Sirf ${price} mein` : `Just ${price}`) : L === "hi" ? "आज ही लें" : L === "hl" ? "Aaj hi lo" : "Treat yourself"),
    sub: L === "hi" ? `${p} पर` : L === "hl" ? `${p} pe` : `on ${p}`,
    badge: price && i.product.was ? rupee(i.product.was) : "", cta,
    primary: `${deal ? deal + " on " : ""}${p}${price ? " at " + price : ""}.${i.product.was ? " Was " + rupee(i.product.was) + "." : ""}${cod ? " COD available." : ""} ${L === "en" ? "Grab yours." : "Abhi lo."}`.trim(),
    why: "Leads with the deal. Offer-first statics work best for warm and ready-to-buy shoppers (MOFU/BOFU).",
  };
  const trustLines = i.trust.length ? i.trust : [];
  const trust: AdCopy = {
    headline: cod ? (L === "hi" ? "डिलीवरी पर पेमेंट करें" : L === "hl" ? "Pay on delivery. Tension nahi." : "Pay when it arrives.") : (L === "hi" ? `${p}, बिना झंझट` : L === "hl" ? `${p}, bina jhanjhat` : `${p}, minus the worry.`),
    sub: trustLines.length ? trustLines.slice(0, 3).join(" · ") : about,
    badge: "", cta,
    primary: `${p}.${trustLines.length ? " " + trustLines.join(" · ") + "." : ""}${about ? " " + about + "." : ""}`.trim(),
    why: trustLines.length ? "Answers the 'what if' before they ask. COD, delivery and returns reduce first-order fear for Indian shoppers." : "A calm, reassuring version. Tick COD / returns in the product step to make this ad stronger.",
  };
  return { remix, offer, trust };
}
