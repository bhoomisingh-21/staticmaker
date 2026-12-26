import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import RoasCalc from "./RoasCalc";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = {
  title: "Break-even ROAS & CAC calculator with GST, COD & RTO · burrow",
  description: "Free break-even ROAS and CAC calculator for Indian D2C brands, with GST, COD, RTO and payment fees. Plus how much to spend when you start a new Meta ad account.",
};

export default function Page() {
  return (
    <ToolShell slug="roas-calculator" title={<>Your real <em>break-even ROAS</em> and CAC.</>}
      sub="With GST, COD, RTO and fees counted, the way Indian D2C works. Change any number and everything updates.">
      <RoasCalc />
    </ToolShell>
  );
}
