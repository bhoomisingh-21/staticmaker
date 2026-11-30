"use client";

import { useRef } from "react";
import IntroAdCard from "@/components/intro/IntroAdCard";
import { deckTitle } from "@/lib/content";
import { introAds } from "@/lib/introAds";
import { Flip, ScrollTrigger, registerGsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const ads = introAds.slice(2, 8);

export default function AdDeck() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const stage = root.current?.querySelector(".deck-stage");
      if (!stage) return;
      const narrow = window.matchMedia("(max-width: 767px)").matches;
      const reduce = prefersReducedMotion();
      if (narrow || reduce) return;

      let step = 0;
      const spin = () => {
        const cards = stage.querySelectorAll(".deck-card");
        if (cards.length < 2) return;
        const state = Flip.getState(cards);
        stage.appendChild(cards[0]);
        Flip.from(state, { duration: 0.55, ease: "power2.inOut", absolute: true });
      };

      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top 65%",
        end: "bottom 35%",
        onUpdate: (self) => {
          const next = Math.min(4, Math.floor(self.progress * 5));
          if (next > step) {
            spin();
            step = next;
          }
        },
      });
      stage.addEventListener("click", spin);
      return () => {
        trigger.kill();
        stage.removeEventListener("click", spin);
      };
    },
    { scope: root },
  );

  return (
    <section className="deck" ref={root}>
      <div className="container">
        <h2 className="deck-title">{deckTitle}</h2>
        <div className="deck-stage">
          {ads.map((ad) => (
            <article className="deck-card" key={ad.id}>
              <IntroAdCard ad={ad} />
            </article>
          ))}
        </div>
        <p className="deck-note">Scroll to shuffle. On a phone, swipe the row.</p>
      </div>
    </section>
  );
}
