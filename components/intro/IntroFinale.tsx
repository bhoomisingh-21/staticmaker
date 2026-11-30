import { introFinale } from "@/lib/content";
import ProductShape from "./ProductShape";

/** The one creative the batch collapses into. */
export default function IntroFinale() {
  return (
    <div className="ms-final">
      <div className="ms-final-top">
        <span className="ms-final-brand">
          <span className="ms-final-mark">m</span>
          makestatics
        </span>
        <span className="ms-final-badge">{introFinale.badge}</span>
      </div>
      <div className="ms-final-products" aria-hidden="true">
        <span style={{ ["--accent" as string]: "#B3121F", color: "#FFF1DE" }}>
          <ProductShape id="bottle" />
        </span>
        <span style={{ ["--accent" as string]: "#E04E14", color: "#141110" }}>
          <ProductShape id="sneaker" />
        </span>
        <span style={{ ["--accent" as string]: "#141110", color: "#FFF1DE" }}>
          <ProductShape id="coffee-cup" />
        </span>
      </div>
      <h2>{introFinale.headline}</h2>
      <span className="ms-final-cta">{introFinale.cta} →</span>
    </div>
  );
}
