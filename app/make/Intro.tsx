"use client";
// The cooking intro for /make: ingredients fly into a pot on a stove, then "Let's cook your version."
// ── The cooking intro ──
export function Pot({ small }: { small?: boolean }) {
  return (
    <svg className={"mk-pot" + (small ? " small" : "")} viewBox="0 0 220 200" aria-hidden="true">
      <g className="mk-steam" fill="none" stroke="#FFF7EC" strokeWidth="6" strokeLinecap="round" opacity=".85">
        <path d="M80 40 C 70 25, 92 15, 82 0" /><path d="M110 44 C 100 26, 122 16, 112 -2" /><path d="M140 40 C 130 25, 152 15, 142 0" />
      </g>
      <g className="mk-lid"><rect x="42" y="56" width="136" height="16" rx="8" fill="#17110D" /><rect x="98" y="44" width="24" height="14" rx="6" fill="#17110D" /></g>
      <path d="M36 72 h148 v58 a40 40 0 0 1 -40 40 h-68 a40 40 0 0 1 -40 -40 z" fill="#FF5A1F" stroke="#17110D" strokeWidth="6" />
      <rect x="18" y="84" width="22" height="12" rx="6" fill="#17110D" /><rect x="180" y="84" width="22" height="12" rx="6" fill="#17110D" />
      <path d="M58 100 h104" stroke="#FFF7EC" strokeWidth="6" strokeLinecap="round" opacity=".5" />
      <g className="mk-flame">
        <path d="M80 200 C 70 186, 84 178, 88 168 C 92 182, 100 186, 96 200 Z" fill="url(#mkf)" />
        <path d="M104 200 C 94 184, 108 172, 112 160 C 116 176, 126 184, 120 200 Z" fill="url(#mkf)" />
        <path d="M128 200 C 120 186, 132 178, 136 168 C 140 182, 148 186, 144 200 Z" fill="url(#mkf)" />
      </g>
      <defs><linearGradient id="mkf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1E5BFF" /><stop offset=".6" stopColor="#4FC3FF" /><stop offset="1" stopColor="#B8F0FF" /></linearGradient></defs>
    </svg>
  );
}
export default function Intro({ refImage, onSkip }: { refImage?: string; onSkip: () => void }) {
  const items = [
    { side: -1, y: -40, r: -18, d: 0.05, node: refImage ? <img src={refImage} alt="" referrerPolicy="no-referrer" /> : <b style={{ background: "#FF8CC6" }}>winning ad</b> },
    { side: 1, y: -80, r: 14, d: 0.2, node: <b style={{ background: "#D7FF3A" }}>50% OFF</b> },
    { side: -1, y: 60, r: 10, d: 0.38, node: <b style={{ background: "#FFF7EC" }}>your product</b> },
    { side: 1, y: 40, r: -12, d: 0.52, node: <b style={{ background: "#FFC21A" }}>COD ✓</b> },
    { side: -1, y: -120, r: 6, d: 0.68, node: <span className="mk-swatch3"><i style={{ background: "#FF5A1F" }} /><i style={{ background: "#FF8CC6" }} /><i style={{ background: "#5CC8FF" }} /></span> },
    { side: 1, y: -10, r: -8, d: 0.82, node: <b style={{ background: "#17110D", color: "#FFF7EC", borderColor: "#FFF7EC" }}>Aa</b> },
    { side: -1, y: 10, r: 20, d: 0.96, node: <span className="mk-emoji">🌶️</span> },
    { side: 1, y: 90, r: 16, d: 1.08, node: <b style={{ background: "#5CC8FF" }}>Hinglish</b> },
    { side: -1, y: -70, r: -10, d: 1.2, node: <b style={{ background: "#FFF7EC" }}>₹799</b> },
    { side: 1, y: -130, r: 8, d: 1.32, node: <span className="mk-emoji">✨</span> },
    { side: -1, y: 110, r: -6, d: 1.44, node: <b style={{ background: "#FF5A1F" }}>logo</b> },
  ];
  return (
    <div className="mk-intro">
      <button className="mk-skip" onClick={onSkip}>Skip intro</button>
      <div className="mk-stage" role="img" aria-label="Ingredients fly into a pot on a stove">
        {items.map((it, i) => (
          <div key={i} className="mk-ing" style={{ "--sx": `${it.side * 52}vw`, "--sy": `${it.y}px`, "--r": `${it.r}deg`, "--d": `${it.d}s` } as React.CSSProperties}>{it.node}</div>
        ))}
        <div className="mk-glow" />
        <div className="mk-bounce"><Pot /></div>
        <div className="mk-stove" />
        <div className="mk-splash" /><div className="mk-splash two" />
      </div>
      <h1 className="mk-intro-t">Let’s cook <span>your</span> version.</h1>
    </div>
  );
}
