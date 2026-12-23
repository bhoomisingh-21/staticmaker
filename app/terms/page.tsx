import LegalPage, { BUSINESS, CONTACT_EMAIL } from "@/components/legal/LegalPage";
export const metadata = { title: "Terms of service · makestatics" };
export default function Terms() {
  return (
    <LegalPage title="Terms of service" updated="23 December 2026">
      <p>These terms are an agreement between you and {BUSINESS} (&quot;makestatics&quot;, &quot;we&quot;), [registered address], for the use of makestatics.</p>
      <h2>Your account</h2>
      <p>You sign in with Google. Keep your account to yourself and tell us at {CONTACT_EMAIL} if you think someone else is using it.</p>
      <h2>What you can make</h2>
      <p>You can use the ads and photos you make for your own brand or your clients, on any platform. You must have the right to use the product photos, logos and links you add. Don&apos;t make anything illegal, misleading, hateful or that copies someone else&apos;s brand.</p>
      <h2>AI output</h2>
      <p>Images and words are made by AI and can contain mistakes, including in prices, spelling and product details. Check every ad before you publish it. You are responsible for the claims in your ads.</p>
      <h2>Plans and credits</h2>
      <p>Free and paid plans include a monthly number of ads. Unused ads [do / do not] carry over. Prices are in Indian rupees and include [GST as applicable]. You can cancel anytime; see our <a href="/refund">refund policy</a>.</p>
      <h2>Changes and ending</h2>
      <p>We may change these terms and will show the new date above. We can suspend accounts that break them. These terms are governed by the laws of India, with courts in [your city] having jurisdiction.</p>
      <h2>Contact</h2>
      <p>{CONTACT_EMAIL}</p>
    </LegalPage>
  );
}
