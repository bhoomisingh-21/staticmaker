import type { Spec } from "../engine";

const STARS = `<g fill="#fff">${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 37.3) % 100}" cy="${(i * 61.7) % 100}" r="${(i % 5) * 0.08 + 0.12}" opacity="${0.4 + (i % 3) * 0.2}"/>`).join("")}</g>`;
const MARIGOLD = `<path d="M0 10 C 20 30, 40 30, 60 12" stroke="#5A8F2E" stroke-width="1" fill="none"/>${[6, 18, 30, 42, 54].map((x, i) => `<circle cx="${x}" cy="${14 + (i % 2) * 6}" r="4.5" fill="${i % 2 ? "#F59E0B" : "#F97316"}"/>`).join("")}`;

export const india9: Spec[] = [
  { id: "i053", size: "4:5", bg: "photo", dim: 0.25, ps: [20, 38, 60, 56], fit: ["festive", "witty", "hinglish", "relatable"],
    w: { head: "Jab dost udhaar\n*wapis na kare*", note: "HULK mode\nON!" },
    L: [
      { t: "box", b: [0, 0, 100, 40], c: "linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,0))" },
      { t: "txt", k: "head", b: [8, 16, 84], s: 6.6, f: "i", w: 600, c: "#fff", a: "c", hl: "#E8F23C", lh: 1.15 },
      { t: "svg", b: [36, 31, 28, 3], d: `<path d="M0 70 Q 50 20, 100 60" stroke="#E8F23C" stroke-width="10" fill="none" stroke-linecap="round"/>` },
      { t: "txt", k: "note", b: [68, 58, 28], s: 5, f: "h", c: "#fff", a: "c", r: -14, lh: 1 },
      { t: "logo", b: [4, 92, 30, 5], c: "#fff" },
    ] },
  { id: "i054", size: "4:5", bg: "radial-gradient(ellipse at 50% 40%, #8A2BE2 0%, #5B16C9 55%, #3A0E9C 100%)", fit: ["festive", "playful", "food", "pun"],
    w: { tag: "#GudiPadwa" },
    L: [
      { t: "logo", b: [62, 5, 32, 13], a: "c", c: "#F7C631", r: -12 },
      { t: "box", b: [0, 88, 100, 12], c: "linear-gradient(180deg, rgba(40,10,120,0), rgba(40,10,120,.85))" },
      { t: "box", b: [38, 60, 4, 38], c: "#9A5A2A", r: 10 },
      { t: "pro", b: [8, 10, 84, 70], sh: 2 },
      { t: "txt", k: "tag", b: [20, 86.8, 60], s: 4.4, f: "d", c: "#F7C631", a: "c", u: 1, i: 1, n: 1 },
    ] },
  { id: "i055", size: "4:5", bg: "photo", dim: 0.05, ps: [22, 12, 56, 56], fit: ["festive", "family", "finance", "warm", "devotional-ok"],
    w: { head: "Raise the Gudi for prosperity", sub: "Prepare for a worry-free year ahead", tag: "#Happy*GudiPadwa*" },
    L: [
      { t: "box", b: [0, 66, 100, 34], c: "linear-gradient(180deg, rgba(30,15,5,0), rgba(30,15,5,.85))" },
      { t: "logo", b: [72, 2.6, 25, 5], a: "r", c: "#fff" },
      { t: "txt", k: "head", b: [10, 80, 86], s: 4.6, f: "i", w: 700, c: "#F7C631", n: 1 },
      { t: "txt", k: "sub", b: [10, 85, 86], s: 3.6, f: "i", w: 500, c: "#fff", n: 1 },
      { t: "txt", k: "tag", b: [10, 89.8, 60], s: 4, f: "i", w: 500, c: "#fff", hl: "#F7C631", n: 1 },
    ] },
  { id: "i056", size: "4:5", bg: "#FFFFFF", fit: ["festive", "playful", "gift", "kids"],
    w: { head: "Raise the *Gudi*, turn up the *fun*\nwith *{brand}*!", tag: "#HappyGudiPadwa" },
    L: [
      { t: "svg", b: [0, 0, 30, 8], vb: "0 0 60 30", d: MARIGOLD },
      { t: "logo", b: [76, 2, 22, 7], a: "r", c: "#E8452C" },
      { t: "txt", k: "head", b: [6, 13, 88], s: 5, f: "r", w: 600, c: "#1B1B1B", a: "c", hl: "#C62828", lh: 1.2 },
      { t: "box", b: [24, 34, 56, 44], c: "#F6C343", shape: "circle", o: 0.9 },
      { t: "pro", b: [8, 28, 84, 62], sh: 2 },
      { t: "txt", k: "tag", b: [10, 91.6, 80], s: 5, f: "r", w: 700, c: "#B3261E", a: "c", n: 1 },
    ] },
  { id: "i057", size: "1:1", bg: "linear-gradient(180deg,#0E3B2C 0%,#1E5A3E 55%,#F3EFA8 62%,#F6F0A4 100%)", fit: ["festive", "greeting", "warm", "devotional-ok"],
    w: { head: "Eid Mubarak" },
    L: [
      { t: "svg", b: [0, 18, 100, 44], d: `<g fill="#3E7A3A" opacity=".8"><rect x="5" y="40" width="6" height="60"/><path d="M5 40 q3 -12 6 0"/><rect x="18" y="55" width="22" height="45"/><path d="M18 55 q11 -24 22 0"/><rect x="58" y="50" width="26" height="50"/><path d="M58 50 q13 -28 26 0"/><rect x="88" y="35" width="6" height="65"/><path d="M88 35 q3 -12 6 0"/></g>` },
      { t: "txt", k: "head", b: [5, 9, 90], s: 9.6, f: "g", w: 800, c: "#E8C266", a: "c", u: 1, n: 1, sh: "0 3px 0 #8A6A1E" },
      { t: "box", b: [24, 88, 52, 6], c: "radial-gradient(ellipse, rgba(0,0,0,.25), rgba(0,0,0,0) 70%)" },
      { t: "pro", b: [22, 34, 56, 58], sh: 2 },
      { t: "logo", b: [70, 84, 26, 9], a: "r" },
    ] },
  { id: "i058", size: "1:1", bg: "#05060A", fit: ["festive", "minimal", "premium", "clever", "devotional-ok"],
    w: { head: "" },
    L: [
      { t: "svg", b: [0, 0, 100, 100], d: STARS },
      { t: "box", b: [36, 24, 28, 28], c: "radial-gradient(circle, rgba(255,255,255,.35), rgba(255,255,255,0) 70%)", shape: "circle" },
      { t: "pro", b: [24, 22, 52, 56], sh: 2 },
      { t: "txt", k: "head", b: [10, 84, 80], s: 4.4, f: "s", c: "#fff", a: "c" },
      { t: "box", b: [85, 85, 10, 10], c: "#111", shape: "circle", bd: "2px solid #888" },
      { t: "logo", b: [86, 87.5, 8, 5], a: "c", c: "#fff" },
    ] },
];
