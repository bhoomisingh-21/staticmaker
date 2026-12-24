# makestatics homepage: drop-in files

These files are an exact port of the approved animated homepage prototype
(`prototype-reference.html`: open it in a browser to see the target).
No new libraries are needed. The animations are plain JavaScript in
`initHome.ts`, so nothing should be rewritten or "improved".

## Files

| File | Goes to |
|---|---|
| `app/page.tsx` | replaces `app/page.tsx` |
| `app/home-live.css` | new file `app/home-live.css` |
| `components/home-live/HomeLive.tsx` | new |
| `components/home-live/markup.ts` | new (all the page copy lives here) |
| `components/home-live/initHome.ts` | new (all animations) |
| `prototype-reference.html` | keep in repo root or `/docs` for reference only |

## Prompt to paste into Cursor

```
I'm replacing the homepage with an approved design. The files are already
written; your job is only to wire them in without changing how they look or move.

1. Copy these files into the repo exactly as given:
   app/page.tsx (replace), app/home-live.css, components/home-live/HomeLive.tsx,
   components/home-live/markup.ts, components/home-live/initHome.ts.
   Do NOT edit markup.ts, initHome.ts or home-live.css.

2. Clean up app/layout.tsx so it doesn't fight the new page:
   - Remove the old <Header />, the intro overlay (components/intro/*) and any
     Lenis / smooth-scroll provider from the layout. The new page has its own
     nav, intro loader and scroll handling.
   - Keep <html lang="en"> and <body> with no className that sets a background,
     font or colour (the new CSS controls body background and colour).
   - Remove any next/font className on <body> for the homepage; fonts load from
     home-live.css.

3. In app/globals.css remove rules that style body, html, h1-h3, a, button or
   :root colour tokens globally (they will override the new design). Keep only
   Tailwind/reset lines if present. If /templates or other pages relied on the
   old styles, move those rules into that page's own CSS file instead.

4. Delete now-unused components: components/home/*, components/intro/*,
   components/Header.tsx, components/Sections.tsx, lib/introAds.ts, lib/gsap.ts,
   unless something outside the homepage still imports them. Remove gsap,
   @gsap/react, lenis and motion from package.json only if nothing imports them.

5. Run `npm run dev`, open http://localhost:3000 and compare against
   prototype-reference.html opened in the browser. They must match: intro loader,
   headline animation, card fan, ribbons, colour changes per section, sideways
   gallery, masala flip, layers, pricing count-up, footer wordmark.

6. Run `npm run build` and fix only type or lint errors that block the build
   (initHome.ts has // @ts-nocheck on purpose, leave it).
```

## Notes

- The intro plays once per browser session (sessionStorage key `ms_intro_seen`).
  To see it again: open a new tab or clear session storage.
- The footer email `hello@yourdomain.com` is a placeholder: change it in `markup.ts`.
- To edit copy, edit text inside `markup.ts`. Keep every `id`, `class` and `data-*`
  attribute, since the animations look elements up by them.
- The cursor effects only appear on devices with a mouse. Everything respects the
  "reduce motion" setting.
