import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "makestatics: static & GIF ads for Indian D2C brands",
  description:
    "Funnel-smart, on-brand static and GIF ads in English, Hindi and Hinglish. Bilkul bhi boring nahi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
