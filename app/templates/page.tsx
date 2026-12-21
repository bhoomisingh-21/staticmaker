import Link from "next/link";
import IntroAdCard from "@/components/intro/IntroAdCard";
import { introAds } from "@/lib/introAds";
import { ideas, stageName } from "@/lib/maker/templates";
import "@/components/intro/intro.css";
import "./templates.css";

export const metadata = {
  title: "Templates · makestatics",
  description: "Pick an angle (what your ad says) and a look (how it's built), then make it with your own product.",
};

export default function TemplatesPage() {
  const funnel = ideas.filter((i) => i.kind === "funnel");
  const looks = ideas.filter((i) => i.kind === "layout");
  return (
    <main className="templates">
      <div className="container">
        <Link className="tp-back" href="/">← makestatics</Link>
        <h1>Templates</h1>
        <p className="tp-lead">Pick an <b>angle</b> (what your ad says) or a <b>look</b> (how it&apos;s built). We make it with your real product, in your brand&apos;s colours.</p>
        <div className="tp-actions"><Link className="tp-btn" href="/make">Start from scratch →</Link></div>

        <h2>Angles · what it says</h2>
        {(["tofu", "mofu", "bofu"] as const).map((st) => (
          <section key={st} className="tp-stage">
            <h3>{stageName[st]}</h3>
            <div className="tp-angles">
              {funnel.filter((i) => i.stage === st).map((i) => (
                <article key={i.id} className="tp-angle">
                  <b>{i.name}</b>
                  <p className="tp-ex">{/^["“]/.test(i.example) ? i.example : `“${i.example}”`}</p>
                  <p className="tp-why">{i.why}</p>
                  <Link className="tp-use" href={`/make?idea=${i.id}`}>Use this →</Link>
                </article>
              ))}
            </div>
          </section>
        ))}

        <h2>Looks · how it&apos;s built</h2>
        <div className="templates-grid">
          {looks.map((i) => {
            const ad = introAds.find((a) => a.id === i.introId);
            return (
              <article key={i.id} className="tp-look">
                <div className="tp-prev">{ad && <IntroAdCard ad={ad} />}</div>
                <div className="tp-look-b"><b>{i.name}</b><Link className="tp-use" href={`/make?idea=${i.id}`}>Use this →</Link></div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
