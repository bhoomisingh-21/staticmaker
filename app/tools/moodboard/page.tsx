import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import Moodboard from "./Moodboard";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Ad mood board generator · burrow", description: "Free AI mood board generator: paste your product link or upload a photo and get 6 photoshoot mood boards of your real product, each a 3×3 grid in its own lighting and styling." };

export default function Page() {
  return (
    <ToolShell slug="moodboard" title={<>Your product. <em>Six photoshoots.</em></>} sub="Paste your product link or upload a photo. You get 6 mood boards of your real product, each a 3×3 grid of nine photos in one lighting and styling direction. Pick a look before you shoot or brief an ad." badges={["Your real product", "9 photos per board", "2 boards free, no sign-up"]}>
      <Moodboard />
    </ToolShell>
  );
}
