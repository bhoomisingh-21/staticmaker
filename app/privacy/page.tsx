import LegalPage, { BUSINESS, CONTACT_EMAIL } from "@/components/legal/LegalPage";
export const metadata = { title: "Privacy policy · makestatics" };
export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="23 December 2026">
      <p>{BUSINESS} runs makestatics. This page explains what we collect and why.</p>
      <h2>What we collect</h2>
      <ul>
        <li>From Google sign-in: your name, email address and profile picture.</li>
        <li>What you add: product links, product photos, logos, brand colours and the messages you type.</li>
        <li>Payment details are handled by our payment partner [Razorpay]; we never see or store your card or UPI details.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To sign you in, make your ads, keep your history, provide support and send service emails. We don&apos;t sell your data.</p>
      <h2>Who processes it</h2>
      <p>To make images and words, what you add is sent to our AI providers ([OpenAI, Google, Cloudflare]). Our site is hosted on [Vercel]. They process it only to provide the service to us.</p>
      <h2>Cookies</h2>
      <p>We use one cookie to keep you signed in. Your ad history is also saved in your browser.</p>
      <h2>Your choices</h2>
      <p>Email {CONTACT_EMAIL} to see, correct or delete your data, or to close your account. We reply within [30] days.</p>
      <h2>Grievance officer</h2>
      <p>[Name], {CONTACT_EMAIL}</p>
    </LegalPage>
  );
}
