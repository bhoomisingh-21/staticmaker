import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import Moodboard from "./Moodboard";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Ad mood board generator · burrow", description: "Free AI mood board generator: paste your product link or upload a photo and get 6 photoshoot mood boards of your real product, each a 3×3 grid in its own lighting and styling." };

export default function Page() {
  return (
    <ToolShell slug="moodboard" title={<>Your product. <em>Six photoshoots.</em></>}
      sub="See your real product in six looks, nine photos each, before you book a shoot or brief an ad." note="The first 2 boards are free without an account. Sign in to see all 6, still free.">
      <Moodboard />
    </ToolShell>
  );
}
