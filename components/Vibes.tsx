"use client";

import { useState } from "react";
import { vibeOptions, vibes, type Vibe } from "@/lib/content";

export default function Vibes() {
  const [vibe, setVibe] = useState<Vibe>("spicy");
  const card = vibes[vibe];

  return (
    <section className="vibes" id="vibes">
      <div className="container vibes-grid">
        <div>
          <h2 className="vibes-title">Kitna masala chahiye? You decide.</h2>
          <p className="vibes-lead">
            Safe follows what&apos;s proven. Wild breaks the rules on purpose. Every batch also gets one wildcard that
            ignores templates completely.
          </p>
          <div className="vibes-pills">
            {vibeOptions.map((v) => (
              <button key={v.id} className="studio-pill" aria-pressed={vibe === v.id} onClick={() => setVibe(v.id)}>
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <article className="vibes-card" style={{ background: card.bg, color: card.fg, rotate: card.rot }}>
          <span>{card.tag}</span>
          <p>{card.text}</p>
          <b>₹499 · COD</b>
        </article>
      </div>
    </section>
  );
}
