"use client";

import { useState } from "react";
import { stages, templates, type Stage } from "@/lib/content";

export default function Funnel() {
  const [stage, setStage] = useState<Stage>("tofu");

  return (
    <section id="funnel" className="band-white">
      <div className="container section stack" style={{ gap: 40 }}>
        <div className="stack" style={{ maxWidth: 760 }}>
          <span className="eyebrow">Funnel templates</span>
          <h2 className="display h2">Har stage ka apna ad. Har ad ka apna kaam.</h2>
        </div>

        <div role="tablist" aria-label="Funnel stage" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {stages.map((s) => (
            <button key={s.id} role="tab" className="tab" aria-selected={stage === s.id} onClick={() => setStage(s.id)}>
              <span className="tab-name">{s.name}</span>
              <span className="tab-mood">{s.mood}</span>
            </button>
          ))}
        </div>

        <div className="grid-cards" role="tabpanel">
          {templates[stage].map((t) => (
            <article key={t.name} className="stack" style={{ gap: 14 }}>
              <div
                className="ad lift"
                style={{ aspectRatio: "1 / 1", justifyContent: "flex-end", padding: 26, background: t.bg, color: t.fg }}
              >
                <p className="ad-text" style={{ fontSize: 34 }}>{t.ad}</p>
              </div>
              <h3 className="display" style={{ margin: 0, fontSize: 20, letterSpacing: 0 }}>{t.name}</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: "#333" }}>
                <b>Why it works:</b> {t.why}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
