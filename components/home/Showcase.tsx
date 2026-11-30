"use client";

import { useRef } from "react";
import IntroAdCard from "@/components/intro/IntroAdCard";
import { showcaseTitle } from "@/lib/content";
import { introAds } from "@/lib/introAds";
import { gsap, ScrollTrigger, registerGsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const ads = introAds.slice(0, 10);

/** Pinned horizontal batch that settles into a grid. Phones stack the cards instead. */
export default function Showcase() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const slots = gsap.utils.toArray<HTMLElement>(".oven-slot");
      const inks = gsap.utils.toArray<HTMLElement>(".oven-ink");
      const reduce = prefersReducedMotion();
      const narrow = window.matchMedia("(max-width: 767px)").matches;

      const reveal = () => {
        if (reduce) {
          gsap.set(inks, { xPercent: 100 });
          gsap.from(slots, { opacity: 0, duration: 0.4, stagger: 0.04 });
          return;
        }
        gsap.from(slots, {
          clipPath: "inset(0 100% 0 0)",
          duration: 0.7,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
        gsap.to(inks, {
          xPercent: 100,
          duration: 0.7,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      };

      if (narrow || reduce) {
        gsap.set(slots, { x: 0, y: 0 });
        reveal();
        return;
      }

      const stride = () => (slots[0]?.offsetWidth ?? 200) + 18;
      const placeRow = () => {
        slots.forEach((slot, i) => gsap.set(slot, { x: i * stride(), y: 0 }));
      };
      placeRow();
      reveal();

      const gridX = (i: number) => (i % 3) * stride();
      const gridY = (i: number) => Math.floor(i / 3) * ((slots[0]?.offsetHeight ?? 260) + 18);
      const travel = () => Math.max(0, stride() * (slots.length - 1) - (root.current?.querySelector(".oven-stage") as HTMLElement).clientWidth);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${travel() + 700}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      tl.to(slots, { x: (i) => i * stride() - travel(), duration: 1, ease: "none" });
      tl.to(slots, { x: gridX, y: gridY, duration: 0.55, ease: "power2.inOut" });

      return () => {
        ScrollTrigger.getAll().forEach((st) => {
          if (st.trigger === root.current) st.kill();
        });
      };
    },
    { scope: root },
  );

  return (
    <section className="oven" ref={root}>
      <div className="container">
        <h2 className="oven-title">{showcaseTitle}</h2>
        <div className="oven-stage">
          {ads.map((ad) => (
            <div className="oven-slot" key={ad.id}>
              <div className="oven-card">
                <IntroAdCard ad={ad} />
                <span className="oven-ink" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
