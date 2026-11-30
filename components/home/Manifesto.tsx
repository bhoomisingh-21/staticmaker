"use client";

import { useRef, type ReactNode } from "react";
import { manifestoMarks, manifestoText } from "@/lib/content";
import { gsap, ScrollTrigger, SplitText, registerGsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Cream manifesto. Words fill in on scroll, and red lines draw under the phrases that matter. */
export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const copy = root.current?.querySelector(".manifesto-copy");
      if (!copy) return;
      const reduce = prefersReducedMotion();
      const split = new SplitText(copy, { type: "words", wordsClass: "manifesto-word" });
      const lines = copy.querySelectorAll(".mark path");

      if (reduce) {
        gsap.set(split.words, { opacity: 1 });
        gsap.set(lines, { drawSVG: "100%" });
        return () => split.revert();
      }

      gsap.set(split.words, { opacity: 0.2 });
      gsap.to(split.words, {
        opacity: 1,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: true },
      });
      lines.forEach((path) => {
        const mark = path.closest(".mark");
        gsap.fromTo(path, { drawSVG: "0%" }, {
          drawSVG: "100%",
          ease: "none",
          scrollTrigger: { trigger: mark, start: "top 65%", end: "top 40%", scrub: true },
        });
      });
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section className="manifesto" ref={root}>
      <p className="manifesto-copy">{pieces(manifestoText, manifestoMarks)}</p>
    </section>
  );
}

function pieces(text: string, marks: string[]) {
  const nodes: ReactNode[] = [];
  let rest = text;
  marks.forEach((mark, index) => {
    const at = rest.indexOf(mark);
    if (at < 0) return;
    nodes.push(rest.slice(0, at));
    nodes.push(
      <span className="mark" key={mark}>
        {mark}
        <svg viewBox="0 0 120 16" aria-hidden="true">
          <path d={index === 1 ? "M2 10 C 24 4, 70 14, 118 6" : "M2 8 C 30 14, 80 2, 118 9"} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>,
    );
    rest = rest.slice(at + mark.length);
  });
  nodes.push(rest);
  return nodes;
}
