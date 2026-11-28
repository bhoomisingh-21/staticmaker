"use client";

import { useState, type FormEvent } from "react";
import { headlines, langOptions, type Lang } from "@/lib/content";

const spots = [
  { href: "#start", mark: "⚡", title: "Paste your site", body: "Logo, colours and prices before your chai cools." },
  { href: "#funnel", mark: "◎", title: "Funnel templates", body: "TOFU, MOFU, BOFU. Har ad ka apna kaam." },
  { href: "#sameness", mark: "✦", title: "Anti-sameness", body: "Meta sees three ads, not one lookalike." },
  { href: "#designers", mark: "↓", title: "Designer layers", body: "Text, product, logo. You add the taste." },
];

export default function Hero() {
  const [lang, setLang] = useState<Lang>("hinglish");
  const [submitted, setSubmitted] = useState(false);
  const headline = headlines[lang];
  const splitAt = headline.indexOf(". ");
  const lead = splitAt > 0 ? headline.slice(0, splitAt + 1) : headline;
  const rest = splitAt > 0 ? headline.slice(splitAt + 2) : "";

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <section id="top" className="hero">
      <div className="container">
        <div className="hero-top">
          <div className="hero-copy">
            <span className="eyebrow">✦ Static ads for Indian D2C</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {langOptions.map((o) => (
                <button key={o.id} className="pill" aria-pressed={lang === o.id} onClick={() => setLang(o.id)}>
                  {o.label}
                </button>
              ))}
            </div>
            <h1 className="display hero-h1">
              {lead} {rest && <em>{rest}</em>}
            </h1>
            <p className="lead" style={{ maxWidth: 460 }}>
              Funnel-smart statics and GIFs. On-brand, and <b style={{ color: "var(--ivory)" }}>bilkul bhi boring nahi.</b> Your designer finishes them.
            </p>
            <form id="start" className="url-form" onSubmit={onSubmit}>
              <label htmlFor="ms-url" className="sr-only">Your store URL</label>
              <input id="ms-url" type="url" placeholder="yourbrand.com daalo…" required />
              <button type="submit">Make my statics →</button>
            </form>
            {submitted && (
              <p className="fine" role="status">Brand kit ban raha hai… chai pi lo, 30 second lagenge. (demo)</p>
            )}
            <p className="fine">10 ads free every month. No card.</p>
          </div>

          <div className="collage" aria-hidden="true">
            <img className="swirl-card" src="/images/cherry-swirl.jpg" alt="" />
            <span className="float-badge">No AI slop ✦</span>
            <div className="poster">
              <span>TOFU · problem</span>
              <strong>Dry skin ka drama khatam.</strong>
            </div>
            <img className="float-cherry" src="/images/cherry-pop.jpg" alt="" />
            <div className="offer">
              <b>Buy 2 Get 1.</b>
              <span>Sirf aaj · COD available</span>
            </div>
          </div>
        </div>

        <div className="feature-row">
          {spots.map((s) => (
            <a key={s.href} className="spot" href={s.href}>
              <i>{s.mark}</i>
              <b>{s.title}</b>
              <span>{s.body}</span>
            </a>
          ))}
          <a className="feature-photo" href="#funnel" aria-label="See funnel templates">
            <img src="/images/cherry-swirl.jpg" alt="" />
          </a>
        </div>
      </div>
    </section>
  );
}
