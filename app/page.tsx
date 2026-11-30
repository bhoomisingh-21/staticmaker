import Header from "@/components/Header";
import Hero from "@/components/home/Hero";
import Ribbon from "@/components/home/Ribbon";
import Manifesto from "@/components/home/Manifesto";
import Showcase from "@/components/home/Showcase";
import Breather from "@/components/home/Breather";
import FunnelPath from "@/components/home/FunnelPath";
import AdDeck from "@/components/home/AdDeck";
import Vibes from "@/components/Vibes";
import { Footer, Pricing } from "@/components/Sections";

export default function Home() {
  return (
    <main id="main">
      <Header />
      <Hero />
      <Ribbon />
      <Manifesto />
      <Showcase />
      <Breather />
      <FunnelPath />
      <AdDeck />
      <Vibes />
      <Pricing />
      <Footer />
    </main>
  );
}
