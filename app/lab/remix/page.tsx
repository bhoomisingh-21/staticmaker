import { Suspense } from "react";
import RemixLab from "./RemixLab";
import { adFonts } from "../../fonts";
import "@/lib/templates/ad.css";

// A hidden test page (not linked anywhere, not indexed): compares image models for "Remix this template".
export const metadata = { title: "Remix test · burrow", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <div className={adFonts}>
      <Suspense fallback={null}>
        <RemixLab />
      </Suspense>
    </div>
  );
}
