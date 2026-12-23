// /signin: one button, "Continue with Google". Everyone signs in before /make and /templates.
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, authMissing, readSession, safeNext } from "@/lib/auth/session";
import { adFonts } from "../fonts";
import "./signin.css";

export const metadata = { title: "Sign in · burrow", description: "Sign in to make static ads and product photos for your brand." };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  setup: "Google sign-in isn't switched on yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and AUTH_SECRET in Vercel, then redeploy.",
  denied: "Sign-in was cancelled. Try again when you're ready.",
  expired: "That sign-in took too long. Please try again.",
  google: "Google didn't confirm your account. Please try again.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignIn({ searchParams }: Props) {
  const q = await searchParams;
  const next = safeNext(typeof q.next === "string" ? q.next : "/make");
  const error = typeof q.error === "string" ? q.error : "";
  const user = await readSession((await cookies()).get(COOKIE)?.value);
  if (user) redirect(next);
  const missing = authMissing();
  const ready = missing.length === 0;
  const setup = `Google sign-in isn't switched on for this deployment. It can't see: ${missing.join(", ")}. Add ${missing.length > 1 ? "them" : "it"} in Vercel → Settings → Environment Variables (tick Production), then redeploy.`;
  const msg = !ready ? setup : ERRORS[error] || "";

  return (
    <main className={`si ${adFonts}`}>
      <section className="si-left">
        <Link href="/" className="si-logo"><img src="/burrow-mark.svg" alt="" width={36} height={36} />burrow</Link>
        <div className="si-box">
          <h1>Ads so good, <em>thumbs</em> forget to scroll.</h1>
          <p className="si-sub">Sign in to turn any product link into scroll-stopping static ads and studio product photos.</p>
          {msg && <p className={"si-msg" + (error === "denied" ? " soft" : "")} role="alert">{msg}</p>}
          <a className={"si-google" + (ready ? "" : " off")} href={`/api/auth/google?next=${encodeURIComponent(next)}`} aria-disabled={!ready}>
            <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continue with Google
          </a>
          <ul className="si-perks">
            <li>10 free ads every month</li>
            <li>No card needed</li>
            <li>Your ads saved to your account</li>
          </ul>
          <p className="si-fine">By continuing you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
        </div>
        <p className="si-foot">Made in India for D2C brands · <Link href="/contact">Help</Link></p>
      </section>

      <aside className="si-right" aria-hidden="true">
        <div className="si-stack">
          <div className="si-card c1"><span className="si-b">glowe</span><b>Glow without the drama.</b><i>Shop now</i></div>
          <div className="si-card c2"><span className="si-b">strydr</span><small>FLAT</small><b className="big">50%<br />OFF</b><i>Shop the sale</i></div>
          <div className="si-card c3"><span className="si-b">brewly</span><b className="serif">Monday,<br />handled.</b><i>Order now</i></div>
        </div>
        <p className="si-tag">92 proven ad formats. <span>English, Hinglish, हिंदी.</span></p>
        <p className="si-note">Example ads for made-up brands</p>
      </aside>
    </main>
  );
}
