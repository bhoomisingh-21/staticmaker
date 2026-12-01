import IntroAdCard from "@/components/intro/IntroAdCard";
import { introAds } from "@/lib/introAds";
import "@/components/intro/intro.css";
import "./templates.css";

export default function TemplatesPage() {
  return (
    <main className="templates">
      <div className="container">
        <h1>Templates</h1>
        <p>A batch of formats the studio starts from. Your brand changes the taste.</p>
        <div className="templates-grid">
          {introAds.map((ad) => (
            <IntroAdCard key={ad.id} ad={ad} />
          ))}
        </div>
      </div>
    </main>
  );
}
