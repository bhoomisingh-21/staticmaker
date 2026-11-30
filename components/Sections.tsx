import { designerFeatures, footerTitle, plans, steps } from "@/lib/content";

export function Steps() {
  return (
    <section>
      <div className="container section stack" style={{ gap: 48 }}>
        <h2 className="display h2" style={{ maxWidth: 820 }}>Teen steps. Zero meetings.</h2>
        <ol className="grid-cards" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {steps.map((s) => (
            <li key={s.num} className="step">
              <span className="step-num">{s.num}</span>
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
    <section id="designers">
      <div className="container section designers-grid">
        <img src="/images/cherry-swirl.jpg" alt="Glossy cherries and raspberries on pink cream" />
        <div className="stack" style={{ gap: 20 }}>
          <span className="eyebrow">For designers</span>
          <h2 className="display h2">Designer ki jagah nahi lete. Superpowers dete hain.</h2>
          <p className="lead">
            Ideas, what&apos;s working, and 10 starting points before your first coffee. You add the taste. We do the
            grunt work.
          </p>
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
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section className="pricing" id="pricing">
      <div className="container">
        <h2 className="pricing-title">Pricing jo ad budget na khaaye.</h2>
        <div className="pricing-grid">
          {plans.map((plan, index) => (
            <article key={plan.name} className={index === 1 ? "price price-hot" : "price"}>
              {index === 1 && <span className="price-sticker">Most popular</span>}
              <h3>{plan.name}</h3>
              <p className="price-amount">
                {plan.price}
                <small>{plan.per}</small>
              </p>
              <p>{plan.desc}</p>
              <a href="#studio-url">{plan.cta}</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="container finale">
      <img src="/images/cherry-swirl.jpg" alt="" />
      <div className="finale-copy">
        <span className="eyebrow">Simple. Powerful.</span>
        <h2 className="display">Chalo, ads banate hain. Boring wale nahi.</h2>
        <a href="#start" className="btn-pink">Make 10 free statics →</a>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="studio-foot">
      <div className="container">
        <h2>{footerTitle}</h2>
        <a className="studio-foot-cta" href="#studio-url">
          Make my statics →
        </a>
        <p className="studio-word">makestatics</p>
        <p className="studio-foot-meta">Made in India, for brands that refuse to look like everyone else. · [CONTACT EMAIL]</p>
      </div>
    </footer>
  );
}
