import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import AvatarMap from "./AvatarMap";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Customer avatar mind map · burrow", description: "Free customer avatar generator: your ideal buyer mapped out from real reviews, with their day, fears, objections, words and ad hooks for every branch." };

export default function Page() {
  return (
    <ToolShell slug="avatar-map" title={<>Meet the person <em>you're selling to.</em></>} sub="Built from real reviews and Reddit threads: one customer avatar, mapped into 8 branches, with ad hooks written from each one." badges={["Researched live on Google", "8 branches + hooks", "Download as an image"]}>
      <AvatarMap />
    </ToolShell>
  );
}
