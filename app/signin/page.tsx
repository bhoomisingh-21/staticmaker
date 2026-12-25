// /signin: Log in / Sign up tabs, Google, and email with a 6-digit code. Everyone signs in before /make and /templates.
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, authMissing, readSession, safeNext } from "@/lib/auth/session";
import { mailReady } from "@/lib/auth/mailer";
import AuthCard from "./AuthCard";
import { BUNNY_SVG } from "@/lib/content/bunny";
import "../site.css";
import "./signin.css";

export const metadata = { title: "Sign in · burrow", description: "Sign in to make static ads and product photos for your brand." };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  denied: "Sign-in was cancelled. Try again when you're ready.",
  expired: "That sign-in took too long. Please try again.",
  google: "Google didn't confirm your account. Please try again.",
};
const SIDE = ["sticky-note", "whatsapp-chat", "price-drop"];
// The burrow bunny (semi-realistic, with a carrot) that peeks out of its hole on the right
const BUNNY = <span className="si-bunny" dangerouslySetInnerHTML={{ __html: BUNNY_SVG }} />;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignIn({ searchParams }: Props) {
  const q = await searchParams;
  const next = safeNext(typeof q.next === "string" ? q.next : "/make");
  const error = typeof q.error === "string" ? q.error : "";
  const user = await readSession((await cookies()).get(COOKIE)?.value);
  if (user) redirect(next);
  const missing = authMissing();
  const google = missing.length === 0;
  const setup = !google ? `Sign-in isn't switched on for this deployment. It can't see: ${missing.join(", ")}. Add ${missing.length > 1 ? "them" : "it"} in Vercel → Settings → Environment Variables (tick Production), then redeploy.` : "";
  const msg = setup || ERRORS[error] || "";
  const from = next.startsWith("/tools") ? "to keep using the free tools" : "to start making ads";

  return (
    <main className="si">
      <section className="si-left">
        <Link href="/" className="si-logo"><img src="/burrow-mark.svg" alt="" width={34} height={34} />burrow</Link>
        <div className="si-box">
          <p className="si-kick">welcome to the burrow 🐰</p>
          <h1>Log in or sign up {from}.</h1>
          <p className="si-sub">Use Google, or just your email: we send you a 6-digit code. No password needed.</p>
          {msg && <p className={"si-msg" + (error === "denied" ? " soft" : "")} role="alert">{msg}</p>}
          <AuthCard next={next} ready={google} emailReady={!!process.env.AUTH_SECRET && mailReady()} start={q.mode === "signup" ? "signup" : "login"} />
          <p className="si-fine">By continuing you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
        </div>
        <p className="si-foot">Made in India for D2C brands · <Link href="/contact">Help</Link></p>
      </section>

      <aside className="si-right" aria-hidden="true">
        <p className="si-tag">Ads so good, <span>thumbs forget to scroll.</span></p>
        <div className="si-stack">{SIDE.map((id, i) => <img key={id} className={"si-ad a" + i} src={`/images/home/${id}.jpg`} alt="" width={480} height={600} />)}</div>
        <div className="si-ground">
          <p className="si-bubble">psst… your ads are ready 🥕</p>
          <div className="si-hole">
            <i className="si-rim" />
            <div className="si-bun">{BUNNY}</div>
          </div>
          <span className="si-carrot c1">🥕</span><span className="si-carrot c2">🥕</span>
        </div>
        <p className="si-note">Real burrow ads for made-up brands</p>
      </aside>
    </main>
  );
}
