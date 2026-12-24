import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CITY, Mail, OPERATOR } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Terms of use · burrow", description: "The terms for using burrow: accounts, plans, cancellation, what you can make, AI output and your responsibilities." };

const TOC: [string, string][] = [
  ["agree", "Agreeing to these terms"], ["accounts", "Who can use burrow"], ["what", "What burrow does"], ["plans", "Plans and billing"],
  ["cancel", "Cancelling"], ["yours", "Your inputs and responsibilities"], ["rules", "What you can't do"], ["own", "Who owns what"],
  ["ai", "AI output and free tools"], ["third", "Other services"], ["end", "Suspension and ending"], ["warranty", "Disclaimers"],
  ["liability", "Limit of liability"], ["indemnity", "Indemnity"], ["changes", "Changes"], ["law", "Governing law"], ["contact", "Contact"],
];

export default function Terms() {
  return (
    <LegalPage title="Terms of use" toc={TOC} intro={<>
      <p><b>The short version:</b> use burrow to make ads for products you're allowed to sell. Check every ad before you publish it. Paid plans renew monthly and you can cancel anytime; you won't be charged again after you cancel.</p>
    </>}>
      <h2 id="agree">1. Agreeing to these terms</h2>
      <p>These terms are an agreement between you and {OPERATOR}, {CITY} (&quot;burrow&quot;, &quot;we&quot;, &quot;us&quot;) for the use of the burrow website, app and free tools (the &quot;service&quot;). By using burrow you accept these terms and our <Link href="/privacy">privacy policy</Link>. If you use burrow for a business or client, you confirm you can accept these terms for them.</p>

      <h2 id="accounts">2. Who can use burrow</h2>
      <ul>
        <li>You must be 18 or older and able to enter a contract under Indian law.</li>
        <li>You sign in with your Google account. Keep it secure; you are responsible for what happens on your burrow account.</li>
        <li>One person per account. Don&apos;t create extra accounts to get around free limits or a suspension.</li>
        <li>Tell us at <Mail /> straight away if you think someone else is using your account.</li>
      </ul>

      <h2 id="what">3. What burrow does</h2>
      <p>burrow reads a product link or photo you give it and helps you make static Meta ads, AI product photos and ad copy, using code-drawn templates and AI. It also offers free tools such as a hook generator, a break-even ROAS calculator, an audience generator, a mood board, a customer avatar map and an ads guide. We keep improving burrow, so features may change, be added or be removed.</p>

      <h2 id="plans">4. Plans and billing</h2>
      <ul>
        <li><b>Free:</b> ₹0, 10 ads a month for 1 brand.</li>
        <li><b>Creator:</b> ₹499 a month, 100 ads a month for 1 brand.</li>
        <li><b>Studio:</b> ₹1,499 a month, 400 ads a month for up to 3 brands.</li>
      </ul>
      <p>Prices are in Indian rupees. GST is added where it applies and shown before you pay. Paid plans are billed monthly in advance through Razorpay and renew automatically on the same date each month until you cancel. Your monthly ad allowance resets on each billing date; unused ads don&apos;t carry over. Free tools may have their own limits, such as one free run before you sign in and fair-use limits after.</p>
      <p>If we change a price, we&apos;ll tell you before your next billing date, and the new price applies only from the following billing period. If a payment fails, we may pause paid features until it goes through.</p>

      <h2 id="cancel">5. Cancelling</h2>
      <p>You can cancel your paid plan at any time. After you cancel, you keep your plan until the end of the period you&apos;ve already paid for, and you won&apos;t be charged again. Payments already made aren&apos;t refunded, except in the cases in our <Link href="/refund">cancellation and refund policy</Link>.</p>

      <h2 id="yours">6. Your inputs and responsibilities</h2>
      <ul>
        <li>You must own, or have permission to use, every link, photo, logo, brand name and text you add to burrow.</li>
        <li>You are responsible for the ads you publish and the claims in them. They must be true, lawful and follow Meta&apos;s advertising policies, the ASCI Code for advertising in India and the laws for your category (for example rules on health, cosmetic, food or financial claims).</li>
        <li>Prices, discounts and offers in your ads must be real and honoured.</li>
      </ul>

      <h2 id="rules">7. What you can't do</h2>
      <ul>
        <li>Make ads or content that are illegal, false or misleading, hateful, sexually explicit, violent, or that promote weapons, drugs, gambling or scams.</li>
        <li>Pretend to be another person or brand, or use someone else&apos;s trademarks, products or photos without permission.</li>
        <li>Make ads that target or imply personal characteristics such as health, religion, caste, or body shape in ways Meta or the law don&apos;t allow.</li>
        <li>Get around limits, share accounts, or use bots, scrapers or automated tools on burrow.</li>
        <li>Copy, resell or reverse engineer burrow, its templates or its code, or interfere with its security or other users.</li>
      </ul>

      <h2 id="own">8. Who owns what</h2>
      <p><b>Yours:</b> you keep all rights to what you upload. As far as the law allows, you own the ads, photos and text burrow makes for you, and you may use them for your own brand or your clients, on any platform, including paid ads.</p>
      <p><b>Ours:</b> burrow, its website, app, templates, designs, code and brand belong to {OPERATOR}. Using a template in your ad is fine; copying the templates themselves to build another product isn&apos;t.</p>
      <p>AI can make similar results for different people, so we can&apos;t promise your output is unique or free from third-party rights. You give us permission to process your inputs only to provide the service to you.</p>

      <h2 id="ai">9. AI output and free tools</h2>
      <ul>
        <li>AI can make mistakes, including in prices, spelling, product details and facts. Check every ad and every result before you use it.</li>
        <li>Our research tools summarise public web pages found through Google Search. Sources can be wrong or out of date, so check anything important.</li>
        <li>Calculators such as the break-even ROAS tool give estimates from the numbers you enter. They aren&apos;t financial, tax or legal advice.</li>
        <li>We don&apos;t promise any ad results, such as sales, clicks, ROAS or approval by Meta.</li>
      </ul>

      <h2 id="third">10. Other services</h2>
      <p>burrow relies on other services, such as Google for sign-in, Razorpay for payments, and, if you choose a &quot;Free test&quot; engine, Puter. Your use of those services is also covered by their own terms. We aren&apos;t responsible for services we don&apos;t control, or for Meta&apos;s decisions about your ads or ad account.</p>

      <h2 id="end">11. Suspension and ending</h2>
      <p>You can stop using burrow at any time. We may suspend or close an account that breaks these terms, puts other users or burrow at risk, or is used for fraud, and we&apos;ll tell you why where we can. If we close your account without you having broken these terms, we&apos;ll refund the unused part of your current paid period. Sections 6, 8, 9, 12, 13, 14 and 16 continue to apply after your account ends.</p>

      <h2 id="warranty">12. Disclaimers</h2>
      <p>burrow is provided &quot;as is&quot; and &quot;as available&quot;. We work hard to keep it running and accurate, but we don&apos;t guarantee it will always be available, error-free or suitable for a particular purpose, to the extent the law allows.</p>

      <h2 id="liability">13. Limit of liability</h2>
      <p>To the extent the law allows, burrow is not liable for indirect or consequential losses, such as lost profits, lost sales, ad spend, rejected ads or lost data. Our total liability to you for any claim is limited to the amount you paid burrow in the 12 months before the claim, or ₹1,000 if you haven&apos;t paid anything.</p>

      <h2 id="indemnity">14. Indemnity</h2>
      <p>If someone makes a claim against burrow because of the content you uploaded, the ads you published or your breach of these terms, you agree to cover the reasonable costs and losses that result.</p>

      <h2 id="changes">15. Changes to these terms</h2>
      <p>We may update these terms as burrow changes. We&apos;ll update the date at the top, and for significant changes we&apos;ll tell you by email or in the app before they take effect. If you keep using burrow after that, the new terms apply.</p>

      <h2 id="law">16. Governing law</h2>
      <p>These terms are governed by the laws of India. Courts in Mumbai, Maharashtra have exclusive jurisdiction over any dispute. Before going to court, please email us so we can try to sort it out together.</p>

      <h2 id="contact">17. Contact</h2>
      <div className="lg-card"><p><b>{OPERATOR}</b>, {CITY}</p><p>Email: <Mail /></p></div>
    </LegalPage>
  );
}
