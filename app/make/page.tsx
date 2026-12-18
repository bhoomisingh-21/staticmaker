import { Suspense } from "react";
import MakeApp from "./MakeApp";
import "./make.css";

export const metadata = {
  title: "Make my statics · makestatics",
  description: "Paste your website, pick a product, and cook on-brand static ads in 3 sizes.",
};

export default function MakePage() {
  return (
    <Suspense fallback={null}>
      <MakeApp />
    </Suspense>
  );
}
