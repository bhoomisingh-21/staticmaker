import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import CreativeMachine from "./CreativeMachine";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Creative strategy machine for Meta ads · burrow", description: "Free creative strategy tool for Indian D2C brands: your product and a mood in, three full ad angles out, with hooks, primary text, headlines and a visual idea for each." };

export default function Page() {
  return (
    <ToolShell slug="creative-machine" title={<>Product in. <em>A whole creative plan out.</em></>} sub="Pick a mood. It researches your competitors, then writes three angles (one per funnel stage) with hooks, primary text, headlines and what the ad should show." badges={["Researched live on Google", "3 angles, every field", "7 moods"]}>
      <CreativeMachine />
    </ToolShell>
  );
}
