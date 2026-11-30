"use client";

import { useRef, useState } from "react";
import { headlines, heroCta, heroSticker, langOptions, type Lang } from "@/lib/content";
import { gsap, ScrollTrigger, registerGsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Homepage hero. Character art is a stand-in until a Rive or Lottie file replaces it. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [submitted, setSubmitted] = useState(false);
  const line = headlines[lang];

  useGSAP(
    () => {
      registerGsap();
      const reduce = prefersReducedMotion();
      const strike = root.current?.querySelector(".hero-strike path");
      const sticker = root.current?.querySelector(".hero-sticker");
      const outline = root.current?.querySelector(".walk-outline");
      const filled = root.current?.querySelector(".walk-fill");

      if (reduce) {
        if (strike) gsap.set(strike, { drawSVG: "100%" });
        if (sticker) gsap.set(sticker, { opacity: 1, scale: 1, y: 0 });
        if (filled) gsap.set(filled, { opacity: 1 });
        return;
      }

      if (strike) gsap.fromTo(strike, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, ease: "power2.out" });
      if (sticker) gsap.from(sticker, { y: 16, scale: 0.7, opacity: 0, duration: 0.45, delay: 0.35, ease: "back.out(2)" });
      if (filled) {
        gsap.set(filled, { opacity: 0 });
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          animation: gsap.to(filled, { opacity: 1, ease: "none" }),
        });
      }
      if (outline) gsap.to(outline, { opacity: 0.15, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: root, dependencies: [lang] },
  );

  return (
    <section className="studio-hero" id="top" ref={root}>
      <div className="container studio-hero-grid">
        <div>
          <div className="studio-langs">
            {langOptions.map((o) => (
              <button key={o.id} type="button" className="studio-pill" aria-pressed={lang === o.id} onClick={() => setLang(o.id)}>
                {o.label}
              </button>
            ))}
          </div>
          <h1 className="studio-title">
            {line.before}
            <span className="strike-word">
              {line.strike}
              <svg className="hero-strike" viewBox="0 0 140 24" aria-hidden="true">
                <path d="M4 14 C 28 6, 70 20, 136 8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
              <span className="hero-sticker">{heroSticker}</span>
            </span>
            {line.after}
          </h1>
          <form
            className="studio-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
          >
            <label className="sr-only" htmlFor="studio-url">Your store URL</label>
            <input id="studio-url" type="url" required placeholder="yourbrand.com daalo…" />
            <button type="submit">{heroCta}</button>
          </form>
          {submitted && <p className="studio-note" role="status">Brand kit ban raha hai… chai pi lo. (demo)</p>}
        </div>
        <Walkers />
      </div>
    </section>
  );
}

function Walkers() {
  return (
    <div className="walkers" aria-hidden="true">
      {/* TODO: replace this SVG placeholder with a Rive or Lottie file of the designer, founder, dog and cat. */}
      <svg className="walk-outline" viewBox="0 0 420 220">
        <WalkScene stroke />
      </svg>
      <svg className="walk-fill" viewBox="0 0 420 220">
        <WalkScene />
      </svg>
    </div>
  );
}

function WalkScene({ stroke = false }: { stroke?: boolean }) {
  const fill = stroke ? "none" : "var(--cream)";
  const ink = "var(--ink)";
  return (
    <g className="walk-bob" stroke={ink} strokeWidth={stroke ? 3 : 0} fill={fill}>
      <rect x="28" y="150" width="360" height="6" fill={ink} stroke="none" />
      <g>
        <circle cx="90" cy="78" r="16" />
        <rect x="78" y="96" width="24" height="40" rx="8" />
        <rect x="108" y="70" width="46" height="58" rx="6" />
      </g>
      <g>
        <circle cx="210" cy="74" r="16" />
        <rect x="198" y="92" width="24" height="44" rx="8" />
        <rect x="228" y="66" width="46" height="58" rx="6" />
      </g>
      <ellipse cx="320" cy="140" rx="22" ry="12" />
      <circle cx="338" cy="132" r="8" />
      <path d="M360 148 h28 v10 h-18 z" />
      <circle cx="372" cy="156" r="5" />
    </g>
  );
}
