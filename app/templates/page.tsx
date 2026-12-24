import Gallery from "./Gallery";
import { adFonts } from "../fonts";
import "@/lib/templates/ad.css";
import "../site.css";
import "./templates.css";

export const metadata = {
  title: "Ad templates · burrow",
  description: "Proven static ad formats for TOFU, MOFU and BOFU: search bars, WhatsApp chats, receipts, brand letters and more. Fill any of them with your own product.",
};

export default function TemplatesPage() {
  return (
    <div className={adFonts}>
      <Gallery />
    </div>
  );
}
