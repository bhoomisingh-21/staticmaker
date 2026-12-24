import type { IntroAd } from "@/lib/introAds";
import ProductShape from "./ProductShape";

export default function IntroAdCard({ ad }: { ad: IntroAd }) {
  const style = {
    background: ad.bg,
    color: ad.fg,
    borderColor: ad.border,
    ["--accent" as string]: ad.accent,
    ["--bg" as string]: ad.bg,
    ["--fg" as string]: ad.fg,
  };

  return (
    <article className={`iad layout-${ad.layout}`} data-format={ad.format} style={style}>
      <Layout ad={ad} />
    </article>
  );
}

function Brand({ name }: { name: string }) {
  return (
    <span className="iad-brand">
      <span className="iad-mark">{name.slice(0, 1)}</span>
      {name}
    </span>
  );
}

function Cta({ label }: { label: string }) {
  return <span className="iad-cta">{label}</span>;
}

function Layout({ ad }: { ad: IntroAd }) {
  switch (ad.layout) {
    case "product-hero":
      return (
        <>
          <div className="iad-row">
            <Brand name={ad.brand} />
            {ad.badge && <span className="iad-badge">{ad.badge}</span>}
          </div>
          <div className="iad-product iad-product-lg">
            <ProductShape id={ad.product} />
          </div>
          <h3 className="iad-headline">{ad.headline}</h3>
          <Cta label={ad.cta} />
        </>
      );
    case "sale-banner": {
      const mega = ad.headline.replace(/^flat\s+/i, "");
      return (
        <>
          <div className="iad-row">
            <Brand name={ad.brand} />
            <div className="iad-product iad-product-sm">
              <ProductShape id={ad.product} />
            </div>
          </div>
          <h3 className="iad-headline iad-sale-head">
            <span className="iad-sale-kicker">Flat</span>
            <span className="iad-sale-mega">{mega}</span>
          </h3>
          {ad.subline && <p className="iad-sub">{ad.subline}</p>}
          <Cta label={ad.cta} />
        </>
      );
    }
    case "diagonal-split":
      return (
        <>
          <span className="iad-slash" />
          <div className="iad-diag">
            <Brand name={ad.brand} />
            <div className="iad-product iad-product-lg">
              <ProductShape id={ad.product} />
            </div>
            <h3 className="iad-headline">{ad.headline}</h3>
            {ad.price && <span className="iad-price">{ad.price}</span>}
          </div>
        </>
      );
    case "lifestyle":
      return (
        <>
          <Brand name={ad.brand} />
          <div className="iad-product iad-product-lg">
            <ProductShape id={ad.product} />
          </div>
          <h3 className="iad-headline">{ad.headline}</h3>
          <Cta label={ad.cta} />
        </>
      );
    case "ingredient-callout":
      return (
        <>
          <div className="iad-row">
            <Brand name={ad.brand} />
          </div>
          <div className="iad-ing">
            {(ad.notes ?? []).map((note, i) => (
              <span key={note} className={`iad-call iad-call-${i}`}>
                {note}
              </span>
            ))}
            <div className="iad-product iad-product-md">
              <ProductShape id={ad.product} />
            </div>
          </div>
          <h3 className="iad-headline iad-headline-sm">{ad.headline}</h3>
        </>
      );
    case "spec-grid":
      return (
        <>
          <Brand name={ad.brand} />
          <div className="iad-product iad-product-lg iad-glow">
            <ProductShape id={ad.product} />
          </div>
          <ul className="iad-specs">
            {(ad.notes ?? []).map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <h3 className="iad-headline iad-headline-sm">{ad.headline}</h3>
          <div className="iad-row">
            {ad.price && <span className="iad-price">{ad.price}</span>}
            <Cta label={ad.cta} />
          </div>
        </>
      );
    case "typography-only":
      return (
        <>
          <div className="iad-row">
            <Brand name={ad.brand} />
            <div className="iad-product iad-product-sm">
              <ProductShape id={ad.product} />
            </div>
          </div>
          <h3 className="iad-serif">{ad.headline}</h3>
          {ad.subline && <p className="iad-sub">{ad.subline}</p>}
          <Cta label={ad.cta} />
        </>
      );
    case "offer-stack":
      return (
        <>
          <div className="iad-row">
            <Brand name={ad.brand} />
            {ad.badge && <span className="iad-badge">{ad.badge}</span>}
          </div>
          <h3 className="iad-headline iad-offer-head">
            Buy 2
            <span>Get 1</span>
          </h3>
          <div className="iad-product iad-product-md" style={{ ["--accent" as string]: "#FFFFFF", color: "#0E0E0E" }}>
            <ProductShape id={ad.product} />
          </div>
          <Cta label={ad.cta} />
        </>
      );
    case "minimal":
      return (
        <>
          <Brand name={ad.brand} />
          <div className="iad-product iad-product-sm iad-product-quiet">
            <ProductShape id={ad.product} lit />
          </div>
          <div className="iad-min-foot">
            <h3 className="iad-headline iad-headline-sm">{ad.headline}</h3>
            <Cta label={ad.cta} />
          </div>
        </>
      );
    case "festive":
      return (
        <>
          <span className="iad-gold" />
          <div className="iad-row">
            <Brand name={ad.brand} />
            {ad.badge && <span className="iad-badge">{ad.badge}</span>}
          </div>
          <div className="iad-product iad-product-md">
            <ProductShape id={ad.product} />
          </div>
          <h3 className="iad-headline iad-headline-sm">{ad.headline}</h3>
          <Cta label={ad.cta} />
        </>
      );
    case "before-after":
      return (
        <>
          <div className="iad-ba">
            <div className="iad-ba-col iad-ba-before">
              <span>Week 1</span>
              <div className="iad-product iad-product-sm">
                <ProductShape id={ad.product} />
              </div>
            </div>
            <div className="iad-ba-col iad-ba-after">
              <span>Week 8</span>
              <div className="iad-product iad-product-sm">
                <ProductShape id={ad.product} />
              </div>
            </div>
          </div>
          <div className="iad-ba-foot">
            <span className="iad-brand iad-brand-solo">{ad.brand}</span>
            <h3 className="iad-headline iad-headline-sm">{ad.headline}</h3>
          </div>
        </>
      );
    case "meme-style":
      return (
        <>
          {ad.badge && <span className="iad-sticker">{ad.badge}</span>}
          <div className="iad-product iad-product-md iad-meme-phone">
            <ProductShape id={ad.product} />
          </div>
          <h3 className="iad-headline iad-meme-line">{ad.headline}</h3>
          <div className="iad-row">
            <Brand name={ad.brand} />
            <Cta label={ad.cta} />
          </div>
        </>
      );
    default:
      return null;
  }
}
