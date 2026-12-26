import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import CreativeMachine from "./CreativeMachine";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Creative strategy machine for Meta ads · burrow", description: "Free creative strategy tool for Indian D2C brands: your product and a mood in, three full ad angles out, with hooks, primary text, headlines and a visual idea for each." };

export default function Page() {
  return (
    <ToolShell slug="creative-machine" title={<>Product in. <em>Three ad angles out.</em></>}
      sub="One angle for strangers, one for people comparing, one for people ready to buy. Each comes with hooks, text, headlines and what the ad should show." note="The first run is free without an account. After that, sign in and keep going for free.">
      <CreativeMachine />
    </ToolShell>
  );
}
