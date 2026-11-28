import { designerFeatures, plans, steps } from "@/lib/content";

export function Steps() {
  return (
    <section className="band-ink">
      <div className="container section stack" style={{ gap: 48 }}>
        <h2 className="display h2" style={{ maxWidth: 820 }}>Teen steps. Zero meetings.</h2>
        <ol className="grid-cards" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {steps.map((s) => (
            <li key={s.num} className="step">
              <span className="step-num" style={{ color: s.color }}>{s.num}</span>
              <b style={{ fontSize: 22 }}>{s.title}</b>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Designers() {
  return (
    <section id="designers" className="container section">
      <div className="row-wrap" style={{ alignItems: "flex-start" }}>
        <div className="stack" style={{ flex: "1 1 420px", minWidth: 0, gap: 20 }}>
          <span className="eyebrow">For designers</span>
          <h2 className="display h2">Designer ki jagah nahi lete. Superpowers dete hain.</h2>
          <p className="lead">
            Ideas, what&apos;s working, and 10 starting points before your first coffee. You add the taste. We do the
            grunt work.
          </p>
        </div>
        <ul
          style={{
            flex: "1 1 420px",
            minWidth: 0,
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
          }}
        >
          {designerFeatures.map((f) => (
            <li key={f.title} className="feature">
              <b>{f.title}</b>
              {f.body}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section id="pricing" className="band-white">
      <div className="container section stack" style={{ gap: 40 }}>
        <h2 className="display h2">Pricing jo ad budget na khaaye.</h2>
        <div className="grid-cards">
          {plans.map((p) => (
            <div key={p.name} className="plan lift" style={{ background: p.bg }}>
              <span className="display" style={{ fontSize: 24 }}>{p.name}</span>
              <span className="plan-price">
                {p.price}
                <small>{p.per}</small>
              </span>
              <span style={{ lineHeight: 1.5 }}>{p.desc}</span>
              <a href="#start">{p.cta}</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section
      className="container"
      style={{ padding: "128px 32px", display: "flex", flexDirection: "column", gap: 28, alignItems: "center", textAlign: "center" }}
    >
      <h2
        className="display"
        style={{ margin: 0, fontSize: "clamp(44px, 6vw, 88px)", lineHeight: 0.95, letterSpacing: "-0.04em", maxWidth: 960 }}
      >
        Chalo, ads banate hain. Boring wale nahi.
      </h2>
      <a href="#start" className="btn-pink lift">Make 10 free statics →</a>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span className="display" style={{ fontSize: 18 }}>makestatics</span>
        <span>Made in India, for brands that refuse to look like everyone else.</span>
        <span>[CONTACT EMAIL]</span>
      </div>
    </footer>
  );
}
