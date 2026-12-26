import type { Metadata } from "next";
import "./globals.css";
import Analytics from "@/components/Analytics";

export const metadata: Metadata = {
  title: "burrow: scroll-stopping ads and product photos for Indian D2C brands",
  description:
    "Funnel-smart, on-brand static ads and studio product photos in English, Hindi and Hinglish. Bilkul bhi boring nahi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<Analytics /></body>
    </html>
  );
}
