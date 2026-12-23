import type { Metadata } from "next";
import Tools from "./Tools";
import "./tools.css";

export const metadata: Metadata = {
  title: "Free ad tools · burrow",
  description: "Free tools for D2C brands: an ad hook generator, a discount calculator and a Meta ad size guide. No sign-in needed.",
};

export default function Page() {
  return <Tools />;
}
