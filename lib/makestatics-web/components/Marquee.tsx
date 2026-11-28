import { marquee } from "@/lib/content";

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        <span>{marquee}</span>
        <span>{marquee}</span>
      </div>
    </div>
  );
}
