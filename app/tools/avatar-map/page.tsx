import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import AvatarMap from "./AvatarMap";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Customer avatar mind map · burrow", description: "Free customer avatar generator: 4 different buyer avatars for your product, each mapped out from real reviews with their day, fears, objections, words and ad hooks." };

export default function Page() {
  return (
    <ToolShell slug="avatar-map" title={<>Meet the people <em>you're selling to.</em></>} sub="Built from real reviews and Reddit threads: 4 different kinds of buyers for your product (including the ones you didn't think of), each mapped into 8 branches with ad hooks." badges={["Researched live on Google", "8 branches + hooks", "Download as an image"]}>
      <AvatarMap />
    </ToolShell>
  );
}
