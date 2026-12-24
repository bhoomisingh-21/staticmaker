import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import RoasCalc from "./RoasCalc";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = {
  title: "Break-even ROAS calculator with COD & RTO · burrow",
  description: "Free break-even ROAS and CPA calculator for Indian D2C brands, with COD, RTO and payment fees. Plus how much to spend when you start a new Meta ad account.",
};

export default function Page() {
  return (
    <ToolShell slug="roas-calculator" title={<>Your real <em>break-even ROAS.</em></>}
      sub="With COD, RTO and payment fees in, like Indian D2C actually works. Plus how much to spend when you start a new ad account."
      badges={["COD & RTO aware", "Updates as you type", "No sign-in"]}>
      <RoasCalc />
    </ToolShell>
  );
}
