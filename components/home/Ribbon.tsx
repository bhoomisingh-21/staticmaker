"use client";

import { useRef } from "react";
import { ribbon } from "@/lib/content";
import { gsap, ScrollTrigger, registerGsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Ink ribbon. It slides in, then the marquee speeds up a little while scrolling. */
export default function Ribbon() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const band = root.current?.querySelector(".ribbon-band");
      const track = root.current?.querySelector(".ribbon-track");
      if (!band || !track) return;
      if (prefersReducedMotion()) {
        gsap.set(band, { x: 0 });
        return;
      }
      const loop = gsap.to(track, { xPercent: -50, duration: 18, ease: "none", repeat: -1 });
      gsap.from(band, {
        xPercent: 40,
        ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 40%", scrub: true },
      });
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const boost = Math.min(Math.abs(self.getVelocity()) / 1800, 1.4);
          loop.timeScale(1 + boost);
        },
      });
    },
    { scope: root },
  );

  const line = `${ribbon}${ribbon}`;
  return (
    <div className="ribbon" ref={root}>
      <div className="ribbon-band" aria-hidden="true">
        <div className="ribbon-track">
          <span>{line}</span>
          <span>{line}</span>
        </div>
      </div>
    </div>
  );
}
