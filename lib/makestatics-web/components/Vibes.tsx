"use client";

import { useState } from "react";
import { vibeOptions, vibes, type Vibe } from "@/lib/content";

export default function Vibes() {
  const [vibe, setVibe] = useState<Vibe>("spicy");
  const card = vibes[vibe];

  return (
    <section className="container section">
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

        <div style={{ flex: "1 1 420px", minWidth: 0, display: "flex", justifyContent: "center" }}>
          <div
            className="ad lift"
            style={{
              width: "100%",
              maxWidth: 440,
              aspectRatio: "4 / 5",
              borderRadius: 22,
              padding: 32,
              background: card.bg,
              color: card.fg,
              transform: `rotate(${card.rot})`,
            }}
          >
            <span className="ad-tag" style={{ fontSize: 13 }}>{card.tag}</span>
            <p className="ad-text" style={{ fontSize: card.size, lineHeight: 0.95, letterSpacing: "-0.03em" }}>
              {card.text}
            </p>
            <span style={{ alignSelf: "flex-end", fontWeight: 700 }}>₹499 · COD</span>
          </div>
        </div>
      </div>
    </section>
  );
}
