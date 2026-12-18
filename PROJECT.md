# makestatics: project brief

Read this before writing any code. It explains what we're building, for whom, and the rules every feature must follow.

## What it is

makestatics is a web app that makes **static image ads and short GIF ads (up to 10 seconds)** for **Meta (Facebook + Instagram)**, built for **Indian D2C ecommerce brands and their designers**.

- Ads are organised by funnel stage: **TOFU** (strangers), **MOFU** (interested), **BOFU** (ready to buy).
- Copy works in **English, Hindi and Hinglish** (regional languages later).
- We help designers, not replace them: we give ideas, "what's working" and strong starting points they can finish.

**Our flag:** "AI is making every ad look the same. We make yours look like yours." Meta's Andromeda system groups look-alike ads together, so variety is a performance need, not just taste.

## Who uses it

1. In-house designers and growth teams at Indian D2C brands (₹1–50 Cr revenue).
2. Freelance designers and small agencies handling several brands.
3. Founders who run their own Meta ads.

## Not building (say no to these)

- Video ads longer than 10 seconds, UGC videos or AI talking avatars.
- Copying competitors' images, logos or text.
- Running or optimising ad campaigns or budgets.
- Canva/Adobe integrations (layered export covers designers for now).
- Amazon or marketplace listing images, for now.

## Tech stack

- **Framework:** Next.js (App Router) + TypeScript + React.
- **Styling:** plain CSS in `app/globals.css` (no Tailwind yet). Keep the design tokens below.
- **Fonts:** Anton (homepage display headings), Bricolage Grotesque (other headings), Inter (body), Baloo 2 (Devanagari/Hindi), loaded via `next/font/google` in `app/layout.tsx`.
- **Planned:** Supabase (database, auth, storage), Razorpay (subscriptions, UPI), Vercel (hosting).

## Folder structure

```
app/            pages and layout (App Router)
  globals.css   all styles + colour tokens
  layout.tsx    fonts + metadata
  page.tsx      landing page, composed from components
components/     one file per section or UI piece
lib/content.ts  ALL website copy, colours and pricing; edit words here
public/         images and static files
```

Rule: **copy lives in `lib/content.ts`**, not hard-coded inside components.

## Design system

| Token | Value | Use |
| --- | --- | --- |
| orange | #E04E14 | Primary brand colour: hero, ribbon, full-colour section flips. Headlines 24px and larger may be cream; smaller text, buttons and labels use ink. |
| cream | #FFF1DE | Calm sections, cards, forms. Text on orange headlines. |
| red | #B3121F | Accents: strike lines, scribbles, stickers, hover states. Text on red is always cream. |
| ink | #141110 | Body text, borders, footer. |

Rough balance: orange 50%, cream 30%, red 10%, ink 10%. Never put red text on orange, or orange text on red. Separate them with a cream or ink border, band or sticker. Stickers are red with cream text, or ink with cream text.

- Look: bold, playful, clean. 2px black borders, rounded corners (14–22px), hard offset shadows (`6px 6px 0 #0E0E0E`), slight card rotations, hover "lift".
- Headings: Bricolage Grotesque 800, tight letter-spacing.
- Never put ink text on red, or red text on orange. On orange, text under 24px is ink. On red, text is cream.
- Must work on phones: no horizontal scroll at 390px wide.
- Respect `prefers-reduced-motion`.
- Accessibility: real `<button>`, `<a>`, `<label>`; text contrast at least 4.5:1.

## Voice and copy

- Funny, confident, desi. Hinglish is the default voice ("Ads jo scroll rok dein").
- Short sentences. No corporate jargon.
- Never invent stats, reviews or testimonials. Use clearly marked placeholders like `[CONTACT EMAIL]`.

## How generation works (core architecture)

Three AI jobs, each behind its own swappable function:

| Job | Model (current choice) | Notes |
| --- | --- | --- |
| Thinker: angle, copy, layout plan | Claude or Gemini (LLM) | Reads brand kit + the 20–30 most relevant rules from our knowledge base |
| Image maker: background scene only | Google Nano Banana (Gemini image) via batch API; Meta Muse Image (via Vercel AI Gateway) as backup | Never call a model directly from a component; always go through `lib/ai/image.ts` |
| Sameness checker | Image embedding model | Compares a new ad with the brand's earlier ads, flags look-alikes |

**Non-negotiable rules:**
1. **AI only paints the background scene.** Text, prices, logos and badges are rendered in code with real fonts. AI must never draw text, because Hindi and prices get garbled.
2. **Never redraw the product.** Use the real product photo, cut out (background removed), placed on the scene.
3. **One scene, three sizes.** Generate once, then crop or extend to 1:1, 4:5 and 9:16 in code.
4. **GIFs are made by animating layers in code** (price flip, wipe, ticker), not by video models. Export MP4 for Meta, GIF elsewhere.
5. **Cost target: ₹2–5 per finished ad.** Use batch API, cap re-rolls at 2, reuse saved scenes.
6. **Keep the image model swappable.** Models get retired (e.g. gemini-2.5-flash-image is scheduled to retire 15 Mar 2027).
7. **Variety is enforced.** In a batch of 10, no two ads share the same layout + hook. Run the sameness check before showing results.

## Knowledge base ("the brain")

We don't train our own model. We feed a curated knowledge base into every generation:

- **Rulebook:** 200–500 principles extracted from 100+ YouTube videos on static ads, tagged by funnel stage, category and format.
- **Print-ad pattern library:** why great print ads work (hook, layout, hierarchy, contrast). Store the reasoning, never copy the ad.
- **Indian D2C swipe library:** real ads tagged by funnel, angle, offer type (COD, Buy 2 Get 1), language and festival.
- **Taste notes:** the founders' do's and don'ts.

Store these as structured data (JSON or a database table), not inside prompts.

## Creativity controls

- User inputs (their photos, past winners, mood words) outrank our library.
- Safe ↔ Wild slider: Safe follows proven patterns; Wild breaks them on purpose.
- One wildcard ad per batch that ignores templates.
- Brand memory: every edit a designer makes shapes that brand's future ads only.
- Every ad shows a "Why this ad" card: funnel stage, angle, persona, and the rule behind it.

## Features by phase

**Day 30 (launch version)**
- Sign-up/login; brand kit from website URL (logo, colours, fonts, products, prices); manual brand-kit edit; product library with cut-outs; brand DO/DON'T rules; multiple brands (Studio plan).
- TOFU/MOFU/BOFU template gallery (10 per stage at launch) with "why it works"; filters by category, offer, format, language; Indian offer formats (COD, B2G1, prepaid, combo, free gift, countdown).
- Template + product → finished ad; batch of 10 with forced variety; real product + AI scene; text drawn in code; 3 sizes at once; re-roll one part; "Why this ad" card; free-text prompt box.
- Sameness score; Safe ↔ Wild slider; wildcard ad.
- On-image headline + Meta primary text/headline suggestions in English, Hindi, Hinglish, in the brand's tone.
- Layer editor; one-click resize; background removal and change; undo.
- GIFs: 3 animation presets, static → GIF in one click, 3–10 s length, MP4 + GIF export.
- Curated winning-formats library (100 ads) + "Use this format" (structure only, never copying).
- Download PNG/JPG/MP4/GIF + bulk zip; layered export for designers; automatic file naming (brand_funnel_angle_date).
- Plans: Free (10 ads/month), Creator ₹499 (100 ads), Studio ₹1,499 (400 ads, 3 brands, layered export); Razorpay; visible credit counter; onboarding with a sample brand; internal usage + cost dashboard.

**Month 2–3**
- Own models/faces (with consent); brand kit from Instagram; brand memory; festive calendar; idea of the day; save to boards.
- Model-on-product scenes; vision quality check; no repeated layout + hook combos; mood/reference input; idea mode; batch diversity report.
- Review-mined hooks; regional languages; translate an ad.
- Magic edit (box + instruction); duplicate and vary.
- 10+ GIF presets; multi-frame GIFs; funnel GIF templates.
- Spin-off Library: users save ads (Chrome extension or pasted link/screenshot), we rebuild the structure in their brand. Never scrape Meta automatically.
- Niche view; swipe file; monthly trends note.
- ASCI AI-label helper; claim checker; connect Meta ad account (push paused drafts) after Meta app review.
- Team seats; referral credits.

**Later**
- Results by ad from Meta; fatigue alerts; team comments and approvals; agency workspace with white-label export.

## Compliance notes

- India's ASCI guidelines on AI-generated ad content take effect 29 Dec 2026. Flag ads that may need an AI disclosure.
- Beauty/wellness: flag risky claims ("cures", "guaranteed", before/after).
- Uploaded faces need a consent checkbox.
- Don't scrape Meta's Ad Library; its terms prohibit automated collection without permission.

## Current status (26 Nov 2026)

- Landing page built (Next.js), matching the design board: hero with language toggle, sameness demo, funnel tabs, Safe/Wild demo, 3 steps, designers section, pricing, final CTA.
- Domain candidates: makestatics.com, statics.in (not yet bought).
- Next: auth + brand kit from URL, then the generation pipeline.

## Working rules for AI coding assistants

- Read this file first. Ask before adding a new dependency.
- Keep components small, one job each. Put shared types in `lib/`.
- Put API keys in `.env.local` only; never commit them.
- Every AI call goes through a wrapper in `lib/ai/`, with cost logged per call.
- Don't add features from "Not building".
- Test at 390px (phone) and 1440px (desktop) widths.

## Static maker page: /make (18 Dec 2026)

- `app/make/`: cooking intro → chat flow: the ad being remixed (from Burrow) → website → brand kit → product → offer, vibe, language → 3 statics (winning-angle remix, offer-led, trust & COD) × 3 sizes (1:1, 4:5, 9:16) with edit, download and caption copy.
- `app/api/brand`: reads a website's colours, fonts, logo, tone and (Shopify) products in best-seller order. `app/api/img`: same-domain proxy so product photos can be exported.
- `lib/maker/render.ts`: draws every static on canvas: text, prices, logo and the real product are always code-drawn.
- `lib/ai/image.ts`: scene engine switch. **Option A (now):** `template` (free, drawn from brand colours). **Option B:** set `NEXT_PUBLIC_SCENE_ENGINE=ai` + `GEMINI_API_KEY` (billing on) → `/api/scene` paints the background only.
- `app/api/copy`: AI copy in the brand's tone when `GEMINI_API_KEY` is set (free tier works); otherwise built-in copy from `lib/maker/copy.ts`. Never invents numbers, reviews or claims; trust chips are only what the user ticks.
- Burrow's "Make my version" opens `/make?ref=burrow&image=…&headline=…&offer=…&brand=…&angle=…&hook=…`. The homepage form goes to `/make?site=…`.
- Env vars: see `.env.example`.

