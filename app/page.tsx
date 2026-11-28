import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Sameness from "@/components/Sameness";
import Funnel from "@/components/Funnel";
import Vibes from "@/components/Vibes";
import { Designers, FinalCta, Footer, Pricing, Steps } from "@/components/Sections";

export default function Home() {
  return (
    <main id="main">
      <Header />
      <Hero />
      <Marquee />
      <Sameness />
      <Funnel />
      <Vibes />
      <Steps />
      <Designers />
      <Pricing />
      <FinalCta />
      <Footer />
    </main>
  );
}
