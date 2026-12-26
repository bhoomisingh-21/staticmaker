import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CITY, Mail, OPERATOR } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Data deletion · burrow", description: "How to delete your burrow account and data: what we keep, how to delete it yourself, and how to ask us to delete it." };

const TOC: [string, string][] = [["what", "What we keep"], ["yourself", "Delete it yourself"], ["ask", "Ask us to delete it"], ["after", "What happens next"], ["keep", "What we must keep"], ["google", "Remove Google access"], ["extension", "Burrow Chrome extension"], ["contact", "Contact"]];

export default function DataDeletion() {
  return (
    <LegalPage title="Data deletion" toc={TOC} intro={<>
      <p><b>The short version:</b> your ads live in your own browser, so you can delete them yourself any time. To delete your account, email us and we&apos;ll delete it within 30 days. We only keep payment records the law makes us keep.</p>
    </>}>
      <h2 id="what">1. What we keep about you</h2>
      <ul>
        <li><b>Your account:</b> your name, email and profile picture from Google sign-in, your plan and credits, and your sign-in history (when, how, device type and country).</li>
        <li><b>Usage statistics:</b> anonymous Google Analytics data (no name or email), deleted by Google after 14 months.</li>
        <li><b>Payments:</b> if you&apos;ve paid, your plan, invoices and Razorpay payment references. We never see or keep your card details.</li>
        <li><b>Technical logs:</b> short-lived logs (usually up to 30 days) that keep the service working and safe.</li>
      </ul>
      <p>Your chats and the ads you make are <b>not</b> stored on our servers. They&apos;re saved in your own browser on your device. Product photos and links you add pass through our servers only to make your ad. See our <Link href="/privacy">privacy policy</Link> for the full details.</p>

      <h2 id="yourself">2. Delete your ads and history yourself</h2>
      <ul>
        <li>In burrow, delete any chat from your chat history on the left of the Make page.</li>
        <li>Or clear this site&apos;s data in your browser (Settings → Privacy → Site data, then find burrowai.vercel.app and delete it). This removes all your saved chats, ads and settings from that device.</li>
        <li>Sign out from the menu to remove your login from that browser.</li>
      </ul>

      <h2 id="ask">3. Ask us to delete your account</h2>
      <p>Email <Mail /> from the email on your account, with the subject <b>&quot;Delete my data&quot;</b>. If you can&apos;t use that email, tell us the email you signed up with and we&apos;ll confirm it&apos;s you before deleting anything.</p>
      <p>If you have a paid plan, cancel it first (see our <Link href="/refund">cancellation policy</Link>) or tell us in the same email and we&apos;ll cancel it for you.</p>

      <h2 id="after">4. What happens next</h2>
      <ul>
        <li>We reply within 7 days to confirm we&apos;ve got your request.</li>
        <li>We delete your account and personal data within 30 days, and email you when it&apos;s done.</li>
        <li>Deletion can&apos;t be undone. You can always sign up again later as a new user.</li>
      </ul>

      <h2 id="keep">5. What we must keep</h2>
      <p>Indian tax and accounting law makes us keep payment and invoice records (currently for up to 8 years). We keep only what the law needs, use it only for that, and delete it when the period ends. We may also keep information if we need it to deal with fraud, a legal claim or a request from authorities.</p>

      <h2 id="google">6. Remove burrow&apos;s access to your Google account</h2>
      <p>burrow only uses Google to sign you in. To remove that link, go to <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer">myaccount.google.com/connections</a>, choose burrow and remove access.</p>

      <h2 id="extension">7. Using the Burrow Chrome extension?</h2>
      <p>The Burrow extension for Meta Ads Manager has its own steps, including removing its access to your Meta account. See the <a href="/burrow/data-deletion">Burrow extension data deletion page</a>.</p>

      <h2 id="contact">8. Contact</h2>
      <div className="lg-card"><p><b>{OPERATOR}</b>, {CITY}</p><p>Data requests: <Mail /> (subject: &quot;Delete my data&quot;)</p></div>
    </LegalPage>
  );
}
