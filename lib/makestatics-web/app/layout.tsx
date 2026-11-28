import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, Baloo_2 } from "next/font/google";
import "./globals.css";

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
    <html lang="en" className={`${display.variable} ${body.variable} ${hindi.variable}`}>
      <body>{children}</body>
    </html>
  );
}
