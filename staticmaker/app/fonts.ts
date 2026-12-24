// Fonts for the ad templates, self-hosted by next/font. They're served from this site, so the
// PNG export (html-to-image) can embed them. Each one is exposed as a CSS variable used in lib/templates/ad.css.
import { Archivo, Baloo_2, Caveat, Courier_Prime, Instrument_Serif, Inter, Permanent_Marker } from "next/font/google";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--f-inter", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-serif", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--f-caveat", display: "swap" });
const marker = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--f-marker", display: "swap" });
const courier = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-courier", display: "swap" });
const baloo = Baloo_2({ subsets: ["latin", "devanagari"], variable: "--f-baloo", display: "swap" });

export const adFonts = [archivo, inter, serif, caveat, marker, courier, baloo].map((f) => f.variable).join(" ");
