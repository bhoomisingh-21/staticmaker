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
        <span style={{ ["--accent" as string]: "#C2185B", color: "#FFF4E8" }}>
          <ProductShape id="bottle" />
        </span>
        <span style={{ ["--accent" as string]: "#F04A0B", color: "#24120F" }}>
          <ProductShape id="sneaker" />
        </span>
        <span style={{ ["--accent" as string]: "#9E124F", color: "#FFF4E8" }}>
          <ProductShape id="coffee-cup" />
        </span>
      </div>
      <h2>{introFinale.headline}</h2>
      <span className="ms-final-cta">{introFinale.cta} →</span>
    </div>
  );
}
