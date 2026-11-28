"use client";

import { useState } from "react";
import AdCardView from "./AdCardView";
import { colors, diverseCards, genericCard } from "@/lib/content";

export default function Sameness() {
  const [fixed, setFixed] = useState(false);
  const cards = fixed ? diverseCards : [genericCard, genericCard, genericCard];

  return (
    <section id="sameness">
      <div className="container section">
      <div className="stack" style={{ gap: 40 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between", alignItems: "flex-end" }}>
          <div className="stack" style={{ maxWidth: 720 }}>
            <span className="eyebrow">The problem</span>
            <h2 className="display h2">Every AI ad looks the same. Meta notices. So does your customer.</h2>
            <p className="lead">
              Look-alike ads get bundled together by Meta, so your 10 ads compete like 1. We check every batch for
              sameness before you ever download it.
            </p>
          </div>
          <button
            onClick={() => setFixed(!fixed)}
            className="pill"
            aria-pressed={fixed}
            style={{ padding: "16px 26px", fontSize: 17, background: fixed ? colors.espresso : colors.ivory, color: fixed ? colors.ivory : colors.espresso, border: 0 }}
          >
            {fixed ? "Show the boring version" : "Run the sameness check →"}
          </button>
        </div>

        <div className="grid-cards">
          {cards.map((c, i) => (
            <AdCardView key={`${fixed}-${i}`} card={c} />
          ))}
        </div>

        <p style={{ margin: 0, fontWeight: 600 }} role="status">
          {fixed
            ? "Same product, three different ideas. Meta sees three ads, not one."
            : "Three ads. One idea. Meta counts this as one ad."}
        </p>
      </div>
      </div>
    </section>
  );
}
