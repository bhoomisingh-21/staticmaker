import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import HookGenerator from "./HookGenerator";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = {
  title: "Ad hook generator that researches your competitors · burrow",
  description: "Free ad hook generator for Indian D2C brands. It searches Google for your competitors and buyer reviews first, then writes 12 Meta-safe hooks in the mood you pick.",
};

export default function Page() {
  return (
    <ToolShell slug="hook-generator" title={<>Hooks that say what your <em>competitors don't.</em></>}
      sub="burrow searches Google for your category first: competitor ads, reviews, Reddit threads. Then it writes 12 hooks from what it found."
      badges={["Researched live on Google", "12 hooks, 7 styles", "English · Hinglish · हिंदी"]}>
      <HookGenerator />
    </ToolShell>
  );
}
