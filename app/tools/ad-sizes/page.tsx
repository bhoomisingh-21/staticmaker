import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Meta ad sizes for static ads · burrow", description: "The three Meta ad sizes for static ads, and where to keep your words safe in Stories and Reels." };

const SIZES = [
  { r: "1 / 1", name: "Square 1:1", px: "1080 × 1080 px", use: "Feed posts. Works everywhere, smallest on screen." },
  { r: "4 / 5", name: "Portrait 4:5", px: "1080 × 1350 px", use: "Feed. Takes more of the phone screen, usually the best pick for feed." },
  { r: "9 / 16", name: "Story 9:16", px: "1080 × 1920 px", use: "Stories and Reels. Keep words about 230 px from the top and 320 px from the bottom, clear of the profile name and buttons.", tall: true },
];

export default function Page() {
  return (
    <ToolShell slug="ad-sizes" title={<>The three sizes <em>every ad needs.</em></>} sub="burrow makes all three from one design. Here's what each is for." badges={["No sign-in"]}>
      <div className="tl-sizes">
        {SIZES.map((s) => (
          <div key={s.name} className="tl-panel">
            <div className="tl-size-box"><i style={{ aspectRatio: s.r }} className={s.tall ? "tall" : ""}>{s.tall && <><em className="safe t" /><em className="safe b" /></>}</i></div>
            <b>{s.name}</b><span>{s.px}</span><p>{s.use}</p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
