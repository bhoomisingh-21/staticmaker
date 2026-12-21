import { Suspense } from "react";
import MakeApp from "./MakeApp";
import "@/components/intro/intro.css";
import "./make.css";

export const metadata = {
  title: "Make my statics · makestatics",
  description: "Chat your way to on-brand static ads: paste your website, pick a product, choose a template or remix a winning ad.",
};

export default function MakePage() {
  return (
    <Suspense fallback={null}>
      <MakeApp />
    </Suspense>
  );
}
