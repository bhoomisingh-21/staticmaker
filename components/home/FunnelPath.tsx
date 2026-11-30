"use client";

import { useRef } from "react";
import { funnelTitle, steps } from "@/lib/content";
import { gsap, registerGsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const curve = "M40 150 C 220 30, 380 270, 600 140 S 980 20, 1160 150";
const drop = "M80 20 C 80 120, 80 180, 80 340";

export default function FunnelPath() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const narrow = window.matchMedia("(max-width: 767px)").matches;
      const path = root.current?.querySelector<SVGPathElement>(narrow ? ".path-v path" : ".path-h path");
      const icon = root.current?.querySelector(".path-icon");
      if (!path || !icon) return;
      const reduce = prefersReducedMotion();
      if (reduce) {
        gsap.set(path, { drawSVG: "100%" });
        return;
      }
      const trigger = { trigger: root.current, start: "top 75%", end: "bottom 55%", scrub: true };
      gsap.fromTo(path, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: trigger });
      gsap.to(icon, {
        motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true },
        ease: "none",
        scrollTrigger: trigger,
      });
    },
    { scope: root },
  );

  return (
    <section className="funnel-path" ref={root}>
      <div className="container">
        <h2 className="funnel-title">{funnelTitle}</h2>
        <div className="path-board">
          <svg className="path-h" viewBox="0 0 1200 280" aria-hidden="true">
            <path d={curve} />
          </svg>
          <svg className="path-v" viewBox="0 0 160 380" aria-hidden="true">
            <path d={drop} />
          </svg>
          <span className="path-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="14" />
              <path d="M16 7 L18 14 L25 16 L18 18 L16 25 L14 18 L7 16 L14 14 Z" />
            </svg>
          </span>
          <ol className="path-stops">
            {steps.map((step) => (
              <li key={step.num}>
                <b>{step.num}</b>
                <span>{step.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
