import { Suspense } from "react";
import ChatMaker from "./ChatMaker";
import { adFonts } from "../fonts";
import "@/lib/templates/ad.css";
import "./chat.css";

export const metadata = {
  title: "Make an ad · makestatics",
  description: "Paste your product link and chat your way to a static ad in a proven format. Static ads for Indian D2C brands.",
};

export default function MakePage() {
  return (
    <div className={adFonts}>
      <Suspense fallback={null}>
        <ChatMaker />
      </Suspense>
    </div>
  );
}
