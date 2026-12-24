import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import Moodboard from "./Moodboard";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Ad mood board generator · burrow", description: "Free ad mood board generator: upload an ad you love and get a mood board for your product, with palette, fonts, light, props, shot ideas and a ready photo prompt." };

export default function Page() {
  return (
    <ToolShell slug="moodboard" title={<>One ad you love. <em>A whole look for yours.</em></>} sub="Upload an ad whose feel you want. It reads the colours, type, light and props, then builds a board for your product: palette, fonts, shots and rules." badges={["Reads your reference ad", "Palette with hex codes", "Download as an image"]}>
      <Moodboard />
    </ToolShell>
  );
}
