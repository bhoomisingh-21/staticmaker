"use client";
// "← Back": goes to the page they came from on this site, or to `fallback` if they landed here directly.
import { useRouter } from "next/navigation";

export default function BackButton({ fallback = "/", label = "Back" }: { fallback?: string; label?: string }) {
  const router = useRouter();
  return (
    <button type="button" className="back-btn" onClick={() => {
      const fromHere = typeof document !== "undefined" && document.referrer && new URL(document.referrer).origin === location.origin;
      if (fromHere && history.length > 1) router.back(); else router.push(fallback);
    }}>← {label}</button>
  );
}
