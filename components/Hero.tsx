"use client";

import { useState, type FormEvent } from "react";
import { colors, headlines, langOptions, type Lang } from "@/lib/content";

export default function Hero() {
  const [lang, setLang] = useState<Lang>("hinglish");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <section id="top" className="container hero">
      <div className="row-wrap">
        <div className="hero-copy">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {langOptions.map((o) => (
              <button key={o.id} className="pill" aria-pressed={lang === o.id} onClick={() => setLang(o.id)}>
                {o.label}
              </button>
            ))}
          </div>

          <h1 className="display hero-h1">{headlines[lang]}</h1>

          <p style={{ margin: 0, fontSize: 20, lineHeight: 1.5, maxWidth: 560 }}>
            Static aur GIF ads for Indian D2C brands. Funnel-smart, on-brand, and <b>bilkul bhi boring nahi.</b> Your
            designer finishes them. You take the credit. Sab khush.
          </p>

          <form id="start" className="url-form" onSubmit={onSubmit}>
            <label htmlFor="ms-url" className="sr-only">Your store URL</label>
            <input id="ms-url" type="url" placeholder="yourbrand.com daalo…" required />
            <button type="submit">Make my statics →</button>
          </form>

          {submitted && (
            <p style={{ margin: "-12px 0 0", fontWeight: 600 }} role="status">
              Brand kit ban raha hai… chai pi lo, 30 second lagenge. (demo)
            </p>
          )}
          <p style={{ margin: 0, fontSize: 14, color: "var(--grey-text)" }}>
            10 ads free every month. No card. No credit-maths drama.
          </p>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div
            className="ad lift float hero-card-tofu"
            style={{ ["--r" as string]: "-6deg", background: colors.white }}
          >
            <span className="ad-tag" style={{ background: colors.pink50, borderColor: colors.pink50 }}>TOFU</span>
            <div style={{ width: 110, height: 110, borderRadius: "50%", background: colors.pink300, alignSelf: "center", border: `2px solid ${colors.ink}` }} />
            <p className="ad-text" style={{ fontSize: 28 }}>Dry skin ka drama khatam.</p>
          </div>

          <div
            className="ad lift float hero-card-bofu"
            style={{ ["--r" as string]: "5deg", animationDelay: "-2s", background: colors.ink, color: colors.white }}
          >
            <span className="ad-tag" style={{ background: colors.lime, color: colors.ink, borderColor: colors.lime }}>BOFU</span>
            <p className="ad-text" style={{ fontSize: 40, lineHeight: 0.95 }}>Buy 2 Get 1. Sirf aaj.</p>
            <span style={{ alignSelf: "flex-start", border: `2px solid ${colors.white}`, borderRadius: 10, padding: "6px 10px", fontWeight: 700, fontSize: 13 }}>
              COD available
            </span>
          </div>

          <div
            className="ad lift float hero-card-mofu"
            style={{ ["--r" as string]: "-2deg", animationDelay: "-3.5s", background: colors.pink500 }}
          >
            <span className="ad-tag" style={{ background: colors.white, borderColor: colors.white }}>MOFU · GIF</span>
            <p className="ad-text" style={{ fontSize: 30 }}>3 ingredients. 0 nonsense.</p>
          </div>

          <span className="sticker">No AI slop!</span>
        </div>
      </div>
    </section>
  );
}
