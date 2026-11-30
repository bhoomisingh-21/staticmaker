import type { Metadata } from "next";
import { Anton, Bricolage_Grotesque, Inter, Baloo_2 } from "next/font/google";
import IntroOverlay from "@/components/intro/IntroOverlay";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";
import "@/components/home/home.css";

const condensed = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-condensed",
});
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const hindi = Baloo_2({
  subsets: ["devanagari", "latin"],
  weight: ["500", "700", "800"],
  variable: "--font-hindi",
});

export const metadata: Metadata = {
  title: "makestatics: static & GIF ads for Indian D2C brands",
  description:
    "Funnel-smart, on-brand static and GIF ads in English, Hindi and Hinglish. Bilkul bhi boring nahi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${condensed.variable} ${display.variable} ${body.variable} ${hindi.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(sessionStorage.getItem("ms_intro_seen")==="1"){document.documentElement.dataset.intro="seen";}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <SmoothScroll>
          <IntroOverlay />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
