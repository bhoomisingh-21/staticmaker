import type { IntroProduct } from "@/lib/introAds";

/** Flat product drawings. No real logos, no photos. */
export default function ProductShape({
  id,
  lit = false,
  caption,
}: {
  id: IntroProduct;
  lit?: boolean;
  caption?: string;
}) {
  return (
    <svg className="iad-svg" viewBox="0 0 80 80" aria-hidden="true">
      {id === "bottle" && <Bottle />}
      {id === "jar" && <Jar lit={lit} />}
      {id === "sneaker" && <Sneaker />}
      {id === "tshirt" && <Tee />}
      {id === "phone" && <Phone caption={caption} />}
      {id === "coffee-cup" && <Cup />}
      {id === "lipstick" && <Lipstick />}
      {id === "headphones" && <Cans />}
    </svg>
  );
}

function Bottle() {
  return (
    <>
      <rect x="32" y="6" width="16" height="8" rx="2" fill="currentColor" />
      <rect x="35" y="14" width="10" height="6" fill="currentColor" opacity="0.55" />
      <rect x="24" y="20" width="32" height="52" rx="12" fill="var(--accent)" />
      <rect x="28" y="40" width="24" height="24" rx="8" fill="currentColor" opacity="0.18" />
      <rect x="30" y="28" width="5" height="22" rx="2.5" fill="#fff" opacity="0.55" />
      <rect x="30" y="34" width="20" height="8" rx="2" fill="#fff" opacity="0.85" />
    </>
  );
}

function Jar({ lit }: { lit: boolean }) {
  return (
    <>
      {lit && <path d="M40 8c1 5-3 7-1 12 5-3 8 2 4 7h-8c-2-5 2-8 3-12 0-2 1-5 2-7z" fill="#FF8A3D" />}
      <rect x="24" y="24" width="32" height="7" rx="3" fill="currentColor" />
      <rect x="27" y="31" width="26" height="34" rx="10" fill="var(--accent)" />
      <rect x="32" y="40" width="16" height="8" rx="2" fill="#fff" opacity="0.9" />
    </>
  );
}

function Sneaker() {
  return (
    <>
      <path d="M8 54c2 7 12 10 22 10h28c10 0 16-4 18-9 1-2-1-4-4-4H14c-5 0-8 1-6 3z" fill="#0E0E0E" />
      <path
        d="M16 50 24 36c6-2 14-4 22-2l16 6c6 3 10 4 10 9 0 2-3 5-8 5H20c-4 0-6-1-4-4z"
        fill="var(--accent)"
        stroke="#0E0E0E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M30 42h8M42 40h8M54 41h7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M62 38c5 3 8 7 8 12" fill="none" stroke="#0E0E0E" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Tee() {
  return (
    <path
      d="M16 30 28 18c2 7 6 10 12 10s10-3 12-10l12 12-7 8v26H23V38z"
      fill="var(--accent)"
      stroke="#0E0E0E"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  );
}

function Phone({ caption }: { caption?: string }) {
  return (
    <>
      <rect x="22" y="8" width="36" height="64" rx="8" fill="currentColor" />
      <rect x="26" y="16" width="28" height="46" rx="3" fill="var(--accent)" />
      <circle cx="40" cy="66" r="2" fill="var(--bg, #fff)" />
      {caption && (
        <text x="40" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0E0E0E">
          {caption}
        </text>
      )}
    </>
  );
}

function Cup() {
  return (
    <>
      <path d="M32 16c2-6 6-6 8 0" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M38 14c2-6 6-6 8 0" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect x="16" y="28" width="38" height="34" rx="8" fill="var(--accent)" />
      <path d="M54 34h6a8 8 0 0 1 0 16h-6" fill="none" stroke="currentColor" strokeWidth="4" />
      <ellipse cx="35" cy="28" rx="19" ry="5" fill="currentColor" />
      <rect x="24" y="40" width="6" height="14" rx="3" fill="#fff" opacity="0.4" />
    </>
  );
}

function Lipstick() {
  return (
    <>
      <path d="M32 38 40 16l8 22z" fill="#7A1240" />
      <rect x="28" y="36" width="24" height="10" rx="2" fill="currentColor" />
      <rect x="26" y="46" width="28" height="24" rx="4" fill="currentColor" />
      <rect x="26" y="52" width="28" height="6" fill="var(--accent)" />
    </>
  );
}

function Cans() {
  return (
    <>
      <path d="M16 42a24 24 0 0 1 48 0" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <rect x="8" y="36" width="16" height="26" rx="7" fill="var(--accent)" />
      <rect x="56" y="36" width="16" height="26" rx="7" fill="var(--accent)" />
      <rect x="12" y="42" width="4" height="12" rx="2" fill="#fff" opacity="0.45" />
      <rect x="60" y="42" width="4" height="12" rx="2" fill="#fff" opacity="0.45" />
    </>
  );
}
