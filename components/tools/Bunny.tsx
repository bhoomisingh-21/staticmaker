// Burrow's kitchen: the burrow bunny (same drawing as the sign-in page) acting out each tool.
// Scene   = bunny in its hole with the tool's prop (page headers and the hub)
// Cooking = bunny at the stove, shown while an AI tool works
// Mood    = bunny reacting to the numbers in the ROAS calculator
// Motion lives in app/tools/bunny.css and stops for people who ask for less motion.
import type { ReactNode } from "react";
import { BUNNY_SVG } from "@/lib/content/bunny";
import type { ToolIcon } from "@/lib/tools/list";
import "@/app/tools/bunny.css";

// The shared drawing without its carrot and paws, so every scene can hold its own thing
const inner = BUNNY_SVG.replace(/^<svg[^>]*>/, "").replace("</svg>", "");
const BODY = inner.slice(0, inner.indexOf('<g transform="rotate(-28 80 170)">'));
const Paw = ({ x, y }: { x: number; y: number }) => <g><ellipse cx={x} cy={y} rx="11" ry="8.5" fill="#E9DDD0" stroke="#B7A390" strokeWidth=".8" /><path d={`M${x - 5} ${y + 1}v4M${x} ${y + 2}v4M${x + 5} ${y + 1}v4`} stroke="#B7A390" strokeLinecap="round" /></g>;
const Carrot = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><path d="M0-16c-4-9-8-11-11-12M0-16c0-10 1-14 2-17M0-16c4-8 8-10 12-10" stroke="#3E9A3A" strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M-10-15c6-2 14-2 20 0C9 3 6 18 0 30-6 18-9 3-10-15z" fill="url(#bnCarrot)" /><path d="M-7-4h6M-1 5h6M-4 14h4" stroke="#B5450E" strokeWidth="1.3" strokeLinecap="round" opacity=".6" /></g>;
const Hat = () => <g className="hat"><path d="M66 90c-1-8-2-14-3-20-9-1-13-15-3-20 2-12 17-14 20-7 5-7 19-4 20 7 10 5 6 19-3 20-1 6-2 12-3 20-8 4-20 4-28 0z" fill="#fff" stroke="#D9CFC6" strokeWidth="1" /><path d="M65 84c9 4 21 4 30 0l-1 7c-8 4-20 4-28 0z" fill="#F1EAE3" /><path d="M73 78l-2-14M80 79V63M87 78l2-14" stroke="#E0D6CD" strokeWidth="1.4" strokeLinecap="round" /></g>;
const Coin = () => <g><circle r="17" fill="#F2A900" /><circle r="17" fill="#FFD04A" cx="-1.500" /><circle r="13" fill="none" stroke="#E09B00" strokeWidth="1.500" cx="-1.500" /><path d="M-7-6.500H4M-7-2H4M-7-6.500c7 0 8 7.500 0 7.500L1 8" stroke="#8A5A00" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>;

// What the bunny does in each tool, in the bunny's own 160×200 space
const ACT: Record<ToolIcon | "chef", { back?: ReactNode; front: ReactNode; cls?: string; hat?: boolean }> = {
  chef: { front: null, hat: true },
  calc: { front: <><Paw x={56} y={170} /><g transform="translate(128 150)"><g className="b-toss"><g className="b-flip"><Coin /></g></g></g><Paw x={122} y={174} /></> },
  tag: { front: <><path d="M108 166Q124 152 124 128" stroke="#D3C1B0" strokeWidth="16" strokeLinecap="round" fill="none" /><Paw x={60} y={168} /><g transform="translate(124 120)"><g className="b-swing"><path d="M0 4v16" stroke="#17110D" strokeWidth="1.600" /><path d="M0 14l20 13v44h-40V27z" fill="#fff" stroke="#17110D" strokeWidth="1.600" strokeLinejoin="round" /><circle cx="0" cy="26" r="3.500" fill="#17110D" /><circle cx="-7" cy="43" r="4.500" fill="none" stroke="#F2223B" strokeWidth="3" /><circle cx="7" cy="57" r="4.500" fill="none" stroke="#F2223B" strokeWidth="3" /><path d="M8 40L-8 60" stroke="#F2223B" strokeWidth="3" strokeLinecap="round" /></g></g><Paw x={124} y={122} /></> },
  pen: { front: <><Paw x={56} y={170} /><g transform="translate(116 128)"><g className="b-swing"><rect x="-26" y="-4" width="46" height="56" rx="5" fill="#fff" stroke="#17110D" strokeWidth="1.600" /><path d="M-18 8h30M-18 18h30M-18 28h20" stroke="#17110D" strokeWidth="2.200" strokeLinecap="round" /><path d="M-18 40h14" stroke="#FF5A1F" strokeWidth="3.500" strokeLinecap="round" /></g></g><g transform="translate(146 156) rotate(32)"><rect x="-4.500" y="-38" width="9" height="36" rx="1.500" fill="#FFC21A" stroke="#17110D" strokeWidth="1.400" /><rect x="-4.500" y="-44" width="9" height="7" rx="2" fill="#FF8CC6" stroke="#17110D" strokeWidth="1.400" /><path d="M-4.500-2L0 9l4.500-11z" fill="#F3D9B8" stroke="#17110D" strokeWidth="1.400" strokeLinejoin="round" /></g><Paw x={138} y={160} /></> },
  hook: { front: <><g className="b-rod"><path d="M96 170Q150 110 190 62" stroke="#7A4B2A" strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M190 62v74" stroke="#17110D" strokeWidth="1.200" /><g transform="translate(190 136)"><g className="b-swing"><path d="M0 0v22a8 8 0 1 1-15-3" stroke="#4A5560" strokeWidth="3.500" fill="none" strokeLinecap="round" /><g transform="translate(-7 40) rotate(8)"><Carrot s={0.8} /></g></g></g></g><Paw x={70} y={172} /><Paw x={98} y={166} /></> },
  angles: { back: <g transform="translate(80 52)"><g className="b-jug">{["#FF5A1F", "#fff", "#5CC8FF"].map((c, i) => <g key={c} transform={`rotate(${i * 120}) translate(0 -58)`}><g className="b-unjug"><rect x="-15" y="-19" width="30" height="38" rx="4" fill={c} stroke="#17110D" strokeWidth="1.600" /><path d="M-9 8h18M-9 13h11" stroke="#17110D" strokeWidth="2" strokeLinecap="round" /><circle cy="-6" r="6" fill="#FFD04A" stroke="#17110D" strokeWidth="1.400" /></g></g>)}</g></g>, front: <><g className="b-up"><Paw x={48} y={158} /></g><g className="b-up two"><Paw x={112} y={158} /></g></> },
  people: { cls: "b-scan", front: <><g fill="#2B2430" stroke="#17110D" strokeWidth="1.500"><rect x="42" y="100" width="32" height="27" rx="9" /><rect x="86" y="100" width="32" height="27" rx="9" /><rect x="70" y="105" width="20" height="12" rx="3" /></g><g><circle cx="58" cy="113" r="10" fill="#8FD9FF" /><circle cx="102" cy="113" r="10" fill="#8FD9FF" /><path d="M52 110l6-5M96 110l6-5" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></g><Paw x={44} y={130} /><Paw x={116} y={130} /></> },
  map: { front: <><g className="b-look"><path d="M112 128l18 34" stroke="#7A4B2A" strokeWidth="8" strokeLinecap="round" /><circle cx="101" cy="111" r="23" fill="#DFF5FF" stroke="#17110D" strokeWidth="5" /><ellipse cx="101" cy="112" rx="12" ry="14" fill="url(#bnEye)" /><circle cx="97" cy="106" r="4" fill="#fff" /><path d="M86 101q5-8 13-8" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" /><Paw x={128} y={158} /></g><Paw x={62} y={170} /></> },
  grid: { front: <><g><rect x="46" y="138" width="68" height="44" rx="8" fill="#2B2430" stroke="#17110D" strokeWidth="1.500" /><path d="M66 138l4-8h20l4 8z" fill="#2B2430" /><rect x="50" y="146" width="60" height="7" fill="#FF5A1F" /><circle cx="80" cy="163" r="14" fill="#17110D" stroke="#6B625C" strokeWidth="2.500" /><circle cx="80" cy="163" r="7" fill="#5CC8FF" /><circle cx="77" cy="160" r="2.500" fill="#fff" /></g><Paw x={46} y={168} /><Paw x={114} y={168} /><g transform="translate(103 140)"><path className="b-flash" d="M0-34L7-10 30-17 14 0 34 12 10 12 4 34-4 12-30 14-13 0-28-16-7-10z" fill="#fff" /></g></> },
  plan: { front: <><g transform="rotate(-4 80 160)"><rect x="42" y="134" width="76" height="60" rx="6" fill="#fff" stroke="#17110D" strokeWidth="1.600" /><path d="M42 140a6 6 0 0 1 6-6h64a6 6 0 0 1 6 6v9H42z" fill="#17110D" /><path d="M58 129v10M102 129v10" stroke="#17110D" strokeWidth="4" strokeLinecap="round" />{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${54 + i * 17.3} 166)`}><rect x="-6.500" y="-6.500" width="13" height="13" rx="3" fill="#F1EAE3" /><path className="b-tick" style={{ animationDelay: `${i * 0.55}s` }} d="M-4 0l3 3.500 6-7" pathLength={1} stroke="#17703D" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>)}</g><Paw x={42} y={172} /><Paw x={118} y={168} /></> },
};

function Body({ act }: { act: keyof typeof ACT }) {
  const a = ACT[act];
  return <g className={"b-all " + (a.cls || "")}>{a.back}<g className="b-body" dangerouslySetInnerHTML={{ __html: BODY }} />{a.hat && <Hat />}{a.front}</g>;
}
const Hole = ({ back }: { back?: boolean }) => (back
  ? <><ellipse cx="150" cy="236" rx="84" ry="18" fill="#6B4A34" /><ellipse cx="150" cy="236" rx="76" ry="14" fill="#0E0906" /></>
  : <path d="M66 236a84 18 0 0 0 168 0l-8 0a76 14 0 0 1-152 0z" fill="#8A6246" />);

export function Scene({ act }: { act: ToolIcon }) {
  return (
    <svg className={"sc sc-" + act} viewBox="20 -34 270 290" aria-hidden="true">
      <clipPath id={"cl-" + act}><path d="M-60-80H380V236H226a76 14 0 0 1-152 0H-60z" /></clipPath>
      <Hole back />
      <g clipPath={`url(#cl-${act})`}><g className="b-pop"><g transform="translate(62 28) scale(1.1)"><Body act={act} /></g></g></g>
      <Hole />
    </svg>
  );
}

const Flames = ({ n, x, y }: { n: number; x: number; y: number }) => <g>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${x + i * 15} ${y})`}><path className="b-fl" style={{ animationDelay: `${(i * 37) % 60 / -100}s` }} d="M0 0c-7-2-8-9-3-15 0 4 3 4 3-3 6 5 9 15 0 18z" fill={i % 2 ? "#FFC21A" : "#FF5A1F"} /></g>)}</g>;
const Steam = ({ x, y }: { x: number; y: number }) => <g stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none">{[0, 1, 2].map((i) => <path key={i} className="b-st" style={{ animationDelay: `${i * -1.1}s` }} d={`M${x + i * 24} ${y}c-8-10 8-16 0-28`} />)}</g>;
const Stove = () => <g><rect x="24" y="196" width="272" height="78" rx="10" fill="#34292F" /><rect x="24" y="196" width="272" height="12" rx="6" fill="#4C3E46" /><rect x="116" y="222" width="88" height="40" rx="7" fill="#17110D" /><rect x="122" y="228" width="76" height="28" rx="4" fill="#FF5A1F" className="b-glow" />{[50, 80, 240, 270].map((x) => <g key={x}><circle cx={x} cy="240" r="9" fill="#17110D" /><path d={`M${x} 240v-6`} stroke="#FFC21A" strokeWidth="2.500" strokeLinecap="round" /></g>)}<path d="M96 196h128" stroke="#0E0906" strokeWidth="6" strokeLinecap="round" /></g>;

// The big one on the hub: a pan, a flame and a carrot getting tossed
export function Kitchen() {
  return (
    <svg className="sc kt" viewBox="0 -60 320 334" aria-hidden="true">
      <g transform="translate(56 -20) scale(1.1)"><Body act="chef" /></g>
      <Stove /><Flames n={6} x={124} y={196} /><Steam x={134} y={142} />
      {[128, 160, 192].map((x, i) => <g key={x} transform={`translate(${x} 156)`}><g className="b-hop" style={{ animationDelay: `${i * 0.09}s` }}><g className="b-spin" style={{ animationDelay: `${i * 0.09}s` }}>{i === 1 ? <Coin /> : <g transform="rotate(80)"><Carrot s={0.62} /></g>}</g></g></g>)}
      <path d="M186 186Q214 186 234 164" stroke="#CDB9A6" strokeWidth="17" strokeLinecap="round" fill="none" />
      <g className="b-pan"><path d="M212 168l66-18" stroke="#7A4B2A" strokeWidth="9" strokeLinecap="round" /><path d="M100 158h120c-3 18-16 22-60 22s-57-4-60-22z" fill="#5B4D56" /><path d="M100 158h120" stroke="#8B7B85" strokeWidth="4" strokeLinecap="round" /></g>
      <g transform="translate(56 -20) scale(1.1)"><Paw x={48} y={166} /><Paw x={164} y={164} /></g>
    </svg>
  );
}

// While an AI tool works: each step drops something new into the pot
const DROPS = [<Carrot key="a" s={0.62} />, <g key="b"><path d="M-15-12h30v20H-3l-7 7v-7h-5z" fill="#fff" stroke="#17110D" strokeWidth="1.500" strokeLinejoin="round" /><path d="M-9-5H9M-9 1H4" stroke="#17110D" strokeWidth="2" strokeLinecap="round" /></g>, <Coin key="c" />, <g key="d"><circle cy="-3" r="9" fill="#DFF5FF" stroke="#17110D" strokeWidth="3" /><path d="M6 4l9 10" stroke="#7A4B2A" strokeWidth="5" strokeLinecap="round" /></g>, <path key="e" d="M0-15l4.500 10 11 1-8 7 2.500 11L0 8l-10 6L-7.500 3l-8-7 11-1z" fill="#FFC21A" stroke="#17110D" strokeWidth="1.500" strokeLinejoin="round" />];
export function Cooking({ step }: { step: number }) {
  return (
    <svg className="sc ckg" viewBox="0 -44 320 318" aria-hidden="true">
      <g transform="translate(56 -14) scale(1.1)"><Body act="chef" /></g>
      <g className="b-ladle"><path d="M182 150Q206 142 214 104" stroke="#CDB9A6" strokeWidth="16" strokeLinecap="round" fill="none" /><path d="M196 154L226 66" stroke="#8B7B85" strokeWidth="6" strokeLinecap="round" /><g transform="translate(214 100)"><Paw x={0} y={0} /></g></g>
      <g transform="translate(150 112)"><g key={step} className="b-drop">{DROPS[step % DROPS.length]}</g></g>
      <Stove /><Flames n={6} x={124} y={197} />
      <path d="M92 140h136v34a14 14 0 0 1-14 14H106a14 14 0 0 1-14-14z" fill="#F2223B" /><path d="M92 146h136" stroke="#C4142A" strokeWidth="3" /><rect x="86" y="132" width="148" height="11" rx="5.500" fill="#FF6A7B" /><path d="M86 154H74M234 154h12" stroke="#C4142A" strokeWidth="9" strokeLinecap="round" />
      <g fill="#FFB48F">{[112, 146, 184, 206].map((x, i) => <circle key={x} className="b-bub" style={{ animationDelay: `${i * -0.4}s` }} cx={x} cy="132" r={5 + (i % 2) * 3} />)}</g>
      <Steam x={134} y={112} />
    </svg>
  );
}

export function Mood({ mood }: { mood: "happy" | "ok" | "hiding" }) {
  return (
    <svg className={"sc md " + mood} viewBox="50 20 200 236" aria-hidden="true">
      <clipPath id="cl-mood"><path d="M-60-80H380V236H226a76 14 0 0 1-152 0H-60z" /></clipPath>
      <Hole back />
      <g clipPath="url(#cl-mood)"><g className="md-y"><g className="md-hop"><g transform="translate(62 28) scale(1.1)"><g className="b-body" dangerouslySetInnerHTML={{ __html: BODY }} />{mood === "happy" ? <><g transform="translate(80 152) rotate(-24)"><Carrot s={0.95} /></g><Paw x={62} y={158} /><Paw x={98} y={154} /></> : <><Paw x={62} y={172} /><Paw x={98} y={172} /></>}</g></g></g></g>
      <Hole />
    </svg>
  );
}
