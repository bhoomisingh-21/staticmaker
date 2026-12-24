import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import AudienceGen from "./AudienceGen";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Target audience generator for Indian D2C · burrow", description: "Free target audience generator: researched buyer segments for your product, with their pains, words, moments and Meta interest ideas to test." };

export default function Page() {
  return (
    <ToolShell slug="audience-generator" title={<>Who <em>actually</em> buys this?</>} sub="It reads reviews, Reddit and competitor ads for products like yours, then shows you 3 buyer segments: their pains, their words, and what to target on Meta." badges={["Researched from real reviews", "3 segments", "Meta interest ideas"]}>
      <AudienceGen />
    </ToolShell>
  );
}
