import type { AdCard } from "@/lib/content";

export default function AdCardView({ card, aspect = "4 / 5" }: { card: AdCard; aspect?: string }) {
  return (
    <div
      className="ad lift"
      style={{
        aspectRatio: aspect,
        background: card.bg,
        color: card.fg,
        transform: `rotate(${card.rot ?? "0deg"})`,
      }}
    >
      {card.tag && <span className="ad-tag">{card.tag}</span>}
      <p className="ad-text" style={{ fontSize: card.size ?? 34 }}>
        {card.text}
      </p>
    </div>
  );
}
