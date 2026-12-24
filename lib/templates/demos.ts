// Example brands and products for the template previews, so the gallery shows the whole range of Indian D2C:
// skincare, sneakers, drinks, desserts, protein, a nutrition-plan service, coffee, jewellery, haircare, pet food,
// ghee, home fragrance and electronics. Each template always shows the same brand, with words written for it.
// Only the previews use this: a real ad always uses the person's own product and words.
import type { Product } from "./types";

export type DemoCat = "skin" | "sneaker" | "soda" | "froyo" | "protein" | "plan" | "coffee" | "jewel" | "hair" | "pet" | "ghee" | "candle" | "buds";
type Demo = { brand: string; site: string; product: Product; photo: string };
const D = (brand: string, site: string, name: string, image: string, price: number, was: number, photo = image): Demo => ({ brand, site, product: { name, image, price, was }, photo });
export const DEMO_PRODUCTS: Record<DemoCat, Demo> = {
  skin: D("glowe", "glowe.in", "Barrier Repair Serum", "/images/serum-still.jpg", 649, 899, "/images/hero-studio.jpg"),
  sneaker: D("strd", "strd.in", "Everyday Canvas Sneaker", "/images/sneaker.jpg", 2499, 3299, "/images/designer-desk.jpg"),
  soda: D("fizzi", "fizzi.in", "Cherry Pop Soda", "/images/cherry-pop.jpg", 540, 720),
  froyo: D("scoop'd", "scoopd.in", "Cherry Swirl Froyo", "/images/cherry-swirl.jpg", 349, 449),
  protein: D("musclr", "musclr.in", "Double Rich Chocolate Whey", "/images/demo/protein.jpg", 2199, 2799, "/images/demo/protein-scene.jpg"),
  plan: D("fitfuel", "fitfuel.in", "12-Week Indian Meal Plan", "/images/demo/plan.jpg", 1499, 2999, "/images/demo/plan-scene.jpg"),
  coffee: D("brewd", "brewd.in", "Cold Brew Coffee", "/images/demo/coffee.jpg", 499, 640, "/images/demo/coffee-scene.jpg"),
  jewel: D("tara", "tarajewels.in", "Meenakari Jhumkas", "/images/demo/jewel.jpg", 899, 1499, "/images/demo/jewel-scene.jpg"),
  hair: D("kesh", "kesh.in", "Onion Hair Oil", "/images/demo/hair.jpg", 449, 599, "/images/demo/hair-scene.jpg"),
  pet: D("pawsome", "pawsome.in", "Chicken & Rice Dog Food", "/images/demo/pet.jpg", 699, 899, "/images/demo/pet-scene.jpg"),
  ghee: D("desi farms", "desifarms.in", "A2 Cow Ghee", "/images/demo/ghee.jpg", 899, 1100, "/images/demo/ghee-scene.jpg"),
  candle: D("noor home", "noorhome.in", "Sandalwood & Mogra Candle", "/images/demo/candle.jpg", 799, 999, "/images/demo/candle-scene.jpg"),
  buds: D("boomr", "boomr.in", "Boomr Pods X", "/images/demo/buds.jpg", 1999, 3999, "/images/demo/buds-scene.jpg"),
};

type W = Record<string, string>;
// template id → [example brand, words]. Words not listed come from the template's own sample.
export const DEMO_WORDS: Record<string, [DemoCat, W?]> = {
  // ── skincare (these templates' own samples are written for it) ──
  "ai-chat": ["skin"], "whiteboard-drawing": ["skin"], "softboard-note": ["skin"], "at-age": ["skin"], "photo-scribble": ["skin"], "mirror-note": ["skin"],
  "before-after": ["skin"], "before-after-split": ["skin"], "transformation-steps": ["skin"], "review-annotated": ["skin"], "traffic-light": ["skin"],

  // ── sneakers ──
  "sticky-note": ["sneaker", { note: "We're looking for people who've bought 5 'comfy' sneakers and returned all of them.", small: "We made {product} for you." }],
  "audience-callout": ["sneaker", { callout: "Calling everyone who walks *10,000 steps* a day in shoes that *hurt*", sub: "This one's for you. {product}." }],
  "close-friends-story": ["sneaker", { text: "ok I wasn't going to post this but {product} genuinely fixed my 10k-step days" }],
  "pattern-interrupt": ["sneaker", { text: "STOP. Your 'comfy' sneakers aren't.", sub: "(your feet already know)" }],
  "poster-ad": ["sneaker", { headline: "WALK MORE|ACHE LESS" }],
  "snap-story": ["sneaker", { text: "12,000 steps in {product} and my feet are fine?? 😭" }],
  "whatsapp-chat": ["sneaker", { messages: "them: where are your sneakers from??\nthem: you walked ALL day yesterday\nme: lol it's just one pair\nme: [photo]\nme: {product}. no blisters\nthem: ordering rn 😭" }],
  "results-timeline": ["sneaker", { steps: "Day 1 | Comfy straight out of the box\nWeek 1 | 10k steps, no blisters\nWeek 2 | Your go-to pair for everything\nMonth 6 | Still looks new after a wash", note: "Based on what our customers tell us." }],
  "review-hero": ["sneaker", { quote: "I've bought so many 'comfy' sneakers. This is the first pair I wear every single day." }],
  "sponsored-result": ["sneaker", { query: "best comfortable sneakers india", desc: "Washable canvas sneakers made for 10k-step days. Order today, pay on delivery. Easy 7-day returns.", links: "Shop now\nReviews\nSize guide\nTrack order" }],
  "shipping-label": ["sneaker"],

  // ── soda ──
  "search-autocomplete": ["soda", { query: "is there a soda that", suggestions: "is there a soda that isn't full of sugar\nis there a soda that's good for your gut\nis there a soda that tastes like real cherry\nis there a soda that doesn't crash you at 4pm", headline: "Yes, there is: {product}.", cta: "Try a 6-pack" }],
  "missing-poster": ["soda", { caption: "My 4pm energy. Last seen before the 3rd chai.", details: "Answers to: \"let's do one more meeting\"\nLast seen: around lunch\nIf found, it's probably holding a {product}" }],
  battery: ["soda"],
  billboard: ["soda", { headline: "Soda that's actually good for you.", sub: "{product} · {site}" }],
  "hype-vs-real": ["soda", { leftText: "Superfood. Detox. Miracle energy.", rightText: "A tasty soda with real fruit and gut-friendly fibre. That's it." }],
  "ig-comments": ["soda", { comments: "priya.k | bought one 6-pack, now it's 3 a month 😭\nrahul_m | finally a soda my gut likes\nsneha.dixit | tastes like real cherry, not cough syrup\nmeghna_s | 4th order. that's the review" }],
  "overstock-news": ["soda", { body: "We made far too many {product} cans for the summer. Instead of storing them, we're passing the savings on. Once these are gone, prices go back up." }],
  "bundle-tiers": ["soda", { tiers: "6-pack | {price} | {was}\n12-pack | ₹999 | ₹1,440 | Most popular\n24-pack | ₹1,899 | ₹2,880 | Best value" }],
  "wanted-poster": ["soda", { reason: "for making every other soda taste flat" }],
  "fb-text-post": ["soda", { text: "unpopular opinion: you don't need 3 chais to survive 4pm. you need ONE better drink." }],

  // ── froyo ──
  "notes-app": ["froyo", { title: "Things I stopped doing this year", body: "Eating a whole tub of ice cream and feeling awful.\nSkipping dessert to 'be good'.\nPretending fruit is dessert.\n\nFound {product}. Dessert every night, no regret." }],
  "finger-down": ["froyo", { title: "Put a finger down if…", items: "You've eaten ice cream straight from the tub\nYou've hidden dessert from your family\nYou've said 'just one spoon'\nYou've felt guilty after dessert\nYou check the fridge at midnight", footer: "All fingers down? Meet {product}." }],
  "meme-caption": ["froyo", { caption: "me at 11pm opening the freezer 'just to check' on the {product}" }],
  "handwritten-note": ["froyo", { text: "dear me,\nstop skipping dessert\nand then eating the whole tub.\none good scoop is enough.\nit's called {product}.", sign: "— you, after a good week" }],
  receipt: ["froyo", { headline: "The maths on {product}", items: "1 tub | {price}\nServes | 6 nights\nCost per night | ₹58\nOne pastry | ₹180", totalLabel: "COST PER DESSERT", total: "₹58/night", footer: "Cheaper than a pastry. Thank you, come again." }],
  "tweet-review": ["froyo", { text: "not to be dramatic but {product} is the first dessert I don't feel bad about. third tub this month." }],
  "stock-bar": ["froyo", { left: "Only 143 tubs left", sub: "{product} · back next week" }],
  "striked-text": ["froyo", { lies: "zero calories\nhealthier than fruit\nthe dessert that's a salad", truth: "just a really good froyo with less sugar. that's it." }],
  "apology-letter": ["froyo"],

  // ── protein ──
  wrapped: ["protein"], "dating-profile": ["protein"], "cricket-scorecard": ["protein"], "nutrition-label": ["protein"], "chart-card": ["protein"], "expert-quote": ["protein"], "guide-cover": ["protein"],
  "us-vs-them": ["protein", { headline: "Not all whey is made equal", rows: "25g protein per scoop\nNo amino spiking\nMixes in 30 seconds, no lumps\nLab-tested every batch\nCash on delivery" }],
  "ig-story-poll": ["protein", { question: "does your protein shake taste like chalk?", yes: "every day 😩", no: "switched ✨" }],
  "health-app": ["protein", { metric: "Protein today", value: "112 g", change: "↑ 48 g a day since you added {product}" }],
  "distorted-headline": ["protein", { headline: "CHALKY?", sub: "this whey tastes like a brownie. {product}." }],

  // ── nutrition-plan service ──
  "meal-plan": ["plan"], "linkedin-post": ["plan"], "calendar-invite": ["plan"],
  "coach-notes": ["plan", { orders: "Follow your fitfuel plan, 80% of the time\nProtein in every meal\nWalk 8,000 steps a day\nSleep before midnight\nNo crash diets. Ever." }],
  "problem-question": ["plan", { question: "Tried 5 diets and gained it all back?", answer: "{product}: dal, roti and all. Built around how India eats." }],
  "whiteboard-checklist": ["plan", { title: "Before you pick a diet plan, check:", items: "Has dal, roti and rice in it?\nWorks for veg and Jain?\nA real coach to message?\nNo powders you must buy?\nWorks at a family dinner?" }],
  "wrong-right": ["plan", { wrong: "Skip dinner\nBoiled chicken for 30 days\nCut out roti forever", right: "Eat on time\nProtein in every meal\nKeep the roti: {brand}" }],
  "last-year-me": ["plan", { left: "Crash diets every month\nLost 5 kg, gained 7\nSkipped family dinners", right: "One plan, every day\nDown 9 kg in 12 weeks\nDal-roti, still on the menu" }],
  newsletter: ["plan", { from: "{brand} weekly", subject: "Why you're hungry at 10pm", body: "Quick one this week.\n\nThat 10pm hunger isn't a lack of willpower. It's a lunch without enough protein.\n\nWeek 2 of {product} fixes exactly this." }],

  // ── cold coffee ──
  "recipe-card": ["coffee"], "pov-story": ["coffee"], "tip-card": ["coffee"],
  "founder-note": ["coffee", { note: "I started brewing cold coffee in my kitchen because every café one was 70% sugar.\n\nToday every bottle of {product} is brewed for 18 hours from Chikmagalur beans, with nothing added." }],
  "weather-forecast": ["coffee", { line: "chance of a 4pm slump. Unless there's a {product} in the fridge." }],
  "red-flags": ["coffee", { title: "*5 red flags* your coffee is the problem", flags: "It needs 3 spoons of sugar\nYou pay ₹320 for it\nIt's cold by the time you drink it\nIt tastes burnt\nYou're asleep by 3pm anyway" }],
  "hiring-post": ["coffee", { role: "We're hiring: Head of Mornings", perks: "No experience needed\nMust love cold coffee\nPaid in bottles\nWork from your fridge", apply: "Apply at {site}" }],
  "more-expensive": ["coffee", { headline: "Yes, {product} costs more than instant. Here's why.", reasons: "18 hours of cold brewing\n100% Chikmagalur Arabica\nNo sugar, no syrups\nBottled the week you order" }],
  "order-summary": ["coffee", { code: "BREW{off}" }],

  // ── jewellery ──
  "ranking-list": ["jewel"], "wedding-card": ["jewel"], "festive-sale": ["jewel"], "new-drop": ["jewel"], "ios-alert": ["jewel"],
  "gift-guide": ["jewel", { rows: "For your sister | jhumkas she'll steal back\nFor your mom | meenakari she'll wear to every shaadi\nFor yourself | because you deserve gold days" }],
  imessage: ["jewel", { contact: "Didi 💕", messages: "them: where are your earrings from??\nme: guess the price\nthem: ₹5k?\nme: {price} 😌\nme: [photo]\nthem: sending me the link rn" }],
  "quote-static": ["jewel", { quote: "Everyone at the sangeet asked where my jhumkas were from.", name: "Ishita, 27 · Jaipur" }],
  "photo-hero": ["jewel", { headline: "Made for shaadi season.", sub: "Gold-plated, hand-painted meenakari.", cta: "Shop the drop" }],

  // ── haircare ──
  "journey-map": ["hair"],
  "reddit-thread": ["hair", { sub: "r/IndianHaircare", title: "Finally something that worked for my hair fall (not sponsored)", reply: "Same!! {product} is the only oil that didn't make my hair greasy for days. 6 weeks in and the drain is clean.", reply2: "saving this thread" }],
  "fb-post": ["hair", { text: "Not an ad, just sharing because 4 of you asked: this is the oil. 6 weeks in, much less hair in the shower." }],
  trustpilot: ["hair", { title: "Less hair fall, and it doesn't smell like onion", review: "I was scared of the onion smell. It's barely there and washes off in one go. Way less hair on my comb after a month.", name: "Shruti P. · Verified purchase" }],
  "rating-compare": ["hair", { them: "The oil you're using", themLine: "\"greasy for 3 days\"", us: "{product}", usLine: "\"light, and it actually works\"" }],
  "keep-scrolling": ["hair", { items: "your hair never falls in the shower\nyou love greasy oils\nyou've never found hair on your pillow", end: "still here? meet {product}." }],
  "turns-out": ["hair", { text: "turns out my hair wasn't 'just like this'. it needed the right oil.", sub: "found it: {product}" }],
  "four-grid": ["hair", { tiles: "onion + bhringraj\nnon-sticky, washes off\n{price} for 2 months" }],
  "address-this": ["hair", { title: "We have to address the smell.", text: "A lot of you asked if {product} smells like onion.\n\nA little, for a few minutes.\n\nIt washes off in one shampoo." }],

  // ── pet food ──
  "diary-note": ["pet", { date: "Day 14 of the new food", text: "Dear diary,\nmy human finally got it right.\nchicken. rice. no tummy trouble.\nI finished the bowl and asked for more.\nit's {product}. 🐾" }],
  advertorial: ["pet", { outlet: "The {brand} Journal", tag: "PETS", headline: "Why Indian vets are telling dog parents to read the label first", dek: "Real chicken first, no fillers. How one Indian brand rebuilt dog food.", byline: "By the {brand} team · 4 min read" }],
  "ig-dms": ["pet", { messages: "them: ok I need to tell you something\nthem: Bruno actually FINISHED his bowl 😭\nthem: first time in months\nthem: it's {product}\nme: this made our whole day 🐾" }],
  "packing-slip": ["pet", { items: "{product} 3 kg | {price}\nFree treats sample | ₹0\nShipping | FREE", note: "for the goodest boy" }],
  "thank-you-email": ["pet", { note: "Your dog's about to have their best month. We packed a few treats in there too." }],
  "buy-back": ["pet", { text: "Try {product} for 30 days.\nIf your dog doesn't love it, send back the bag, even half-empty.\nFull refund. No forms, no questions." }],
  guarantee: ["pet"],
  "amazon-orders": ["pet"],
  "interactive-ui": ["pet", { title: "Dinner settings", toggles: "Real chicken first\nEasy on the tummy\nShiny coat\n- Fillers\n- Artificial colours" }],

  // ── ghee ──
  "quiz-card": ["ghee"], "where-to-buy": ["ghee"], "delivery-tracking": ["ghee"], "lofi-reminders": ["ghee"],
  "google-images": ["ghee", { query: "pure a2 desi ghee online", labels: "{brand}.in\nThe Better India\nReddit\nBigBasket" }],
  "news-headline": ["ghee", { headline: "Bilona ghee brand from Gujarat sells out 3 times in a month", ticker: "{product} back in stock · {price} · free shipping · {site}" }],
  venn: ["ghee", { left: "Tastes like nani's", right: "Actually pure" }],
  "ingredient-callout": ["ghee", { headline: "What's inside matters", callouts: "A2 milk | from Gir cows\nBilona churned | the slow way\nNo palm oil | ever\nLab tested | every batch" }],
  "not-cheap": ["ghee", { rows: "One jar | {price}\nLasts | a month of daily rotis\nPer roti | under ₹2", end: "real ghee, for under ₹2 a roti." }],

  // ── home fragrance ──
  "important-update": ["candle"], "final-call": ["candle"], "email-inbox": ["candle"],
  "free-gift": ["candle", { gift: "Matchbox + mini tealight set", value: "worth ₹249", terms: "On orders above ₹999 · till stocks last" }],
  "benefit-orbit": ["candle", { title: "one candle. four moods.", points: "calm evenings\nhome smells like a spa\n40 hours of burn\nclean soy wax" }],
  "invest-in-me": ["candle", { rows: "Food delivery this month | ₹4,200\nThat sale you didn't need | ₹2,800\nOne more streaming app | ₹499", end: "{product}, for 40 calm evenings | {price}" }],
  "three-reasons": ["candle", { title: "3 reasons people switch to {product}", reasons: "Clean soy wax, no black soot\nA real sandalwood and mogra scent, not a perfume spray\nBurns for 40 hours, so it lasts the month" }],
  "bin-it": ["candle", { title: "my home, after 3 weeks", bin: "room spray that smells like a mall\nsooty paraffin candles\nincense that gives me a headache", keep: "just {product}" }],

  // ── the newest formats ──
  "mascot-poster": ["protein"], horoscope: ["coffee"], iceberg: ["ghee"], "flavour-lineup": ["candle"], "one-star-twist": ["coffee"],
  "whats-in-the-box": ["protein"], "lab-report": ["ghee", { lab: "Independent food testing lab, Ahmedabad" }], "faq-objections": ["hair"], "pincode-check": ["sneaker", { perks: "Cash on delivery available\nFree size exchange\n19,000+ pincodes across India" }], "coupon-cutout": ["candle"],

  // ── earbuds ──
  "youtube-review": ["buds"], "upi-success": ["buds"], "spin-wheel": ["buds"], "warehouse-sale": ["buds"], "lock-screen": ["buds"], "price-drop": ["buds"],
  "boarding-pass": ["buds", { from: "NSY | Noisy commute", to: "QT | Quiet", flight: "ANC 40DB", date: "Every metro ride", note: "Your ticket: {product} · {price}" }],
  "stat-hero": ["buds", { stat: "40", claim: "hours of playback on one charge, with the case", footnote: "*With noise cancelling off. Lab tested." }],
};
