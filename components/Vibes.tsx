"use client";

import { useState } from "react";
import { vibeOptions, vibes, type Vibe } from "@/lib/content";

export default function Vibes() {
  const [vibe, setVibe] = useState<Vibe>("spicy");
  const card = vibes[vibe];

  return (
    <section className="container section" id="vibes">
      <div className="row-wrap">
        <div className="stack" style={{ flex: "1 1 420px", minWidth: 0, gap: 20 }}>
          <span className="eyebrow">Safe ↔ Wild</span>
          <h2 className="display h2">Kitna masala chahiye? You decide.</h2>
          <p className="lead">
            Safe follows what&apos;s proven. Wild breaks the rules on purpose. Every batch also gets one wildcard that
            ignores templates completely.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {vibeOptions.map((v) => (
              <button
                key={v.id}
                className="pill"
                style={{ padding: "12px 22px" }}
                aria-pressed={vibe === v.id}
                onClick={() => setVibe(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div className="vibe-frame">
          <img src="/images/cherry-swirl.jpg" alt="" />
          <div
            className="ad vibe-card"
            style={{
              borderRadius: 22,
              padding: 24,
              background: card.bg,
              color: card.fg,
            }}
          >
            <span className="ad-tag" style={{ fontSize: 13 }}>{card.tag}</span>
            <p className="ad-text" style={{ fontSize: Math.min(card.size ?? 36, 40), lineHeight: 0.95, letterSpacing: "-0.03em" }}>
              {card.text}
            </p>
            <span style={{ alignSelf: "flex-end", fontWeight: 700 }}>₹499 · COD</span>
          </div>
        </div>
      </div>
    </section>
  );
}
