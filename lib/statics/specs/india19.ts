import type { Layer, Spec } from "../engine";

const grid9 = (): Layer[] => [0, 1, 2].flatMap((r) => [0, 1, 2].flatMap((c): Layer[] => [
  { t: "box", b: [5 + c * 15, 46 + r * 9, 14, 8.2], c: "#fff", rad: 0.6 },
  { t: "pro", b: [6 + c * 15, 46.6 + r * 9, 12, 7] },
]));

export const india19: Spec[] = [
  { id: "i113", size: "1:1", bg: "radial-gradient(ellipse at 70% 40%, #4A2A1A 0%, #1E0E0A 70%)", fit: ["bundle", "offer", "app", "premium"],
    w: { brand: "{brand}", head: "Get 13+ favourites\nat the price of one", h2: "One\nlast\ntime", kick: "At only", price: "{price}", t1: "Use it on all your devices", tag: "Season 9", date: "Oct 14", foot: "T&C apply | Billed annually.", offer: "Flat ₹75 off cashback (new users)  |  Up to ₹100 off cashback (all users)" },
    lab: { h2: "Script words", offer: "Bottom strip" },
    L: [
      { t: "pho", b: [48, 0, 52, 93], ps: [52, 14, 46, 62] },
      { t: "box", b: [40, 0, 18, 93], c: "linear-gradient(90deg,#1E0E0A,rgba(30,14,10,0))" },
      { t: "logo", b: [12, 13, 28, 4.6], a: "c", c: "#fff" },
      { t: "txt", k: "head", b: [3, 19.4, 46], s: 4.8, f: "i", w: 700, c: "#fff", a: "c", lh: 1.15 },
      ...[0, 1, 2].flatMap((i): Layer[] => [{ t: "box", b: [7 + i * 13.6, 33, 11, 9.6], c: "#fff", rad: 1 }, { t: "pro", b: [8 + i * 13.6, 33.6, 9, 8.4] }]),
      ...grid9(),
      { t: "txt", k: "h2", b: [46, 22, 26], s: 9, f: "sc", c: "#E8C266", lh: 0.85, r: -10 },
      { t: "box", b: [4, 74, 46, 11], c: "#5A2A9E", rad: 1 },
      { t: "txt", k: "kick", b: [6, 75, 18], s: 3.2, f: "i", w: 700, c: "#fff", a: "c" },
      { t: "txt", k: "price", b: [6, 79, 18], s: 5, f: "i", w: 800, c: "#fff", a: "c", n: 1 },
      { t: "line", b: [25, 76, 0.1, 7], c: "#fff" },
      { t: "txt", k: "t1", b: [27, 76, 22], s: 1.6, f: "i", w: 700, c: "#fff", u: 1, n: 1 },
      { t: "ico", b: [28, 79.5, 4, 4], n: "phone", c: "#fff" }, { t: "ico", b: [34, 79.5, 4, 4], n: "phone", c: "#fff" }, { t: "ico", b: [40, 79.5, 4, 4], n: "phone", c: "#fff" },
      { t: "txt", k: "tag", b: [66, 79, 24], s: 2.6, f: "i", w: 700, c: "#fff", a: "c", u: 1, n: 1 },
      { t: "txt", k: "date", b: [66, 82.4, 24], s: 2.6, f: "i", w: 700, c: "#fff", a: "c", u: 1, n: 1 },
      { t: "txt", k: "foot", b: [2, 89.8, 40], s: 1.4, f: "i", w: 500, c: "#ddd" },
      { t: "box", b: [0, 93, 100, 7], c: "#fff" },
      { t: "logo", b: [3, 94, 14, 5], c: "#1F3A8A" },
      { t: "txt", k: "offer", b: [22, 94.8, 76], s: 1.7, f: "i", w: 600, c: "#1B1B1B", n: 1 },
    ] },
  { id: "i114", size: "9:16", bg: "photo", dim: 0.05, ps: [14, 56, 72, 30], fit: ["tech", "price", "problem", "bold"],
    w: { brand: "{brand}", head: "{product}", sub: "The problem you hate. The moment you missed.", h2: "Capture it all with {brand}", price: "{price}", was: "_{was}_" },
    L: [
      { t: "box", b: [0, 0, 100, 100], c: "rgba(235,238,240,.82)" },
      { t: "logo", b: [25, 10, 50, 3.4], a: "c", c: "#1B1B1B" },
      { t: "txt", k: "head", b: [10, 15.6, 80], s: 9, f: "c", c: "#E8452C", a: "c", u: 1, n: 1 },
      { t: "txt", k: "sub", b: [6, 23.6, 88], s: 4.6, f: "c", c: "#1B1B1B", a: "c", u: 1, n: 1 },
      { t: "txt", k: "h2", b: [6, 28.4, 88], s: 4.4, f: "c", c: "#E8452C", a: "c", u: 1, n: 1 },
      { t: "pro", b: [8, 36, 84, 51], sh: 2 },
      { t: "box", b: [22, 90, 28, 4.6], c: "#F26A2E", rad: 2.3 },
      { t: "box", b: [48, 90, 30, 4.6], c: "#1B1B1B", rad: 2.3 },
      { t: "txt", k: "price", b: [22, 90, 28, 4.6], s: 4.6, f: "i", w: 600, c: "#fff", a: "c", v: "m", n: 1 },
      { t: "txt", k: "was", b: [50, 90, 28, 4.6], s: 4.6, f: "i", w: 600, c: "#fff", a: "c", v: "m", n: 1 },
    ] },
];
