import type { Metadata } from "next";
import Mover from "./Mover";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import "../site.css";

export const metadata: Metadata = { title: "Move your ads · burrow", robots: { index: false } };

export default function Move() {
  return (
    <>
      <SiteNav />
      <main style={{ maxWidth: 640, margin: "0 auto", padding: "48px 20px 80px" }}><Mover /></main>
      <SiteFooter />
    </>
  );
}
