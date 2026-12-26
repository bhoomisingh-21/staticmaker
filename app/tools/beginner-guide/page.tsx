import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import Guide from "./Guide";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Meta ads guide for your niche · burrow", description: "Free first-month Meta ads plan for your category, budget and price: setup, a week-by-week plan, creatives to test and when to kill or scale." };

export default function Page() {
  return (
    <ToolShell slug="beginner-guide" title={<>Your first month of <em>Meta ads</em>, planned.</>}
      sub="Tell it your category, budget and price. You get a week-by-week plan in plain words." note="The first run is free without an account. After that, sign in and keep going for free.">
      <Guide />
    </ToolShell>
  );
}
