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
        <span style={{ ["--accent" as string]: "#FF8AC4", color: "#0E0E0E" }}>
          <ProductShape id="bottle" />
        </span>
        <span style={{ ["--accent" as string]: "#FF6A1A", color: "#0E0E0E" }}>
          <ProductShape id="sneaker" />
        </span>
        <span style={{ ["--accent" as string]: "#C4622D", color: "#4A2A1A" }}>
          <ProductShape id="coffee-cup" />
        </span>
      </div>
      <h2>{introFinale.headline}</h2>
      <span className="ms-final-cta">{introFinale.cta} →</span>
    </div>
  );
}
