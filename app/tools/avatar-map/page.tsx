import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import AvatarMap from "./AvatarMap";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Customer avatar mind map · burrow", description: "Free customer avatar generator: 4 different buyer avatars for your product, each mapped out from real reviews with their day, fears, objections, words and ad hooks." };

export default function Page() {
  return (
    <ToolShell slug="avatar-map" title={<>Meet the people <em>you’re selling to.</em></>}
      sub="Four different buyers for your product, including ones you may not have thought of. Each is mapped out with hooks you can use." note="The first run is free without an account. After that, sign in and keep going for free.">
      <AvatarMap />
    </ToolShell>
  );
}
