import type { Metadata } from "next";
import LegalPage, { CITY, Mail, OPERATOR } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Privacy policy · burrow", description: "How burrow collects, uses, stores and protects your information, and the choices you have." };

const TOC: [string, string][] = [
  ["who", "Who we are"], ["collect", "What we collect"], ["use", "How we use it"], ["stored", "Where your ads are kept"],
  ["ai", "AI and service providers"], ["links", "Product links you paste"], ["cookies", "Cookies and browser storage"],
  ["share", "When we share information"], ["keep", "How long we keep it"], ["security", "Security"], ["rights", "Your rights"],
  ["children", "Children"], ["transfers", "Processing outside India"], ["changes", "Changes to this policy"], ["contact", "Contact and grievances"],
];

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" toc={TOC} intro={<>
      <p><b>The short version:</b> we collect only what we need to sign you in, make your ads and bill you. Your finished ads are saved in your own browser, not on our servers. We never sell your data, and we don&apos;t use advertising trackers.</p>
    </>}>
      <h2 id="who">1. Who we are</h2>
      <p>burrow is a service that turns product links and photos into Meta ads, product photos and ad strategy, with free tools for brands. It is run by {OPERATOR}, {CITY} (&quot;burrow&quot;, &quot;we&quot;, &quot;us&quot;). This policy explains what we collect when you use the burrow website and app, why, and the choices you have. It is written to meet India&apos;s Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000 and its rules.</p>

      <h2 id="collect">2. What we collect</h2>
      <h3>Your account</h3>
      <p>When you sign in with Google, Google shares your name, email address and profile picture with us. We don&apos;t receive your Google password. If you sign in with an email code, we receive your email address.</p>
      <p>We keep an account record in our database: your email, name, profile picture, how you signed in, when you first and last signed in, how many times, your country (from your internet connection), your plan and credits. Each sign-in is also logged with its time, device type (mobile or desktop) and country.</p>
      <h3>What you give us</h3>
      <ul>
        <li>Product links you paste, and the product details we read from those pages (name, photo, price, brand colours).</li>
        <li>Photos, logos and reference ads you upload, and the text you type: chat messages, briefs and answers in our free tools.</li>
        <li>The ads, photos and text burrow makes for you.</li>
        <li>Messages you send us by email.</li>
      </ul>
      <h3>Payments</h3>
      <p>Paid plans are billed through Razorpay. Razorpay collects your card, UPI or bank details directly; we never see or store your full card number, CVV or UPI PIN. We receive the plan, amount, payment status, a transaction ID and your billing name and email.</p>
      <h3>Technical information</h3>
      <p>Like every website, our servers receive your IP address, browser and device type, the pages you open and error reports. We use these to keep burrow running, secure and fast.</p>
      <h3>Usage analytics</h3>
      <p>We use Google Analytics to understand how burrow is used: pages visited, and actions such as signing up, making an image or ad, using a free tool, picking a scene, resizing or downloading. Google Analytics uses cookies and a random ID; we don&apos;t send it your name, email, phone number, photos or what you type, and IP addresses are anonymised. You can block it with your browser&apos;s tracking protection or Google&apos;s opt-out add-on (tools.google.com/dlpage/gaoptout).</p>
      <p>We also keep our own record of the same actions (which page, which action, when, your device type and country) so we can improve Burrow and help you if something goes wrong. If you&apos;re signed in, it&apos;s linked to your account email; if not, to a random visitor ID. It never includes your prompts, photos or anything you type. It&apos;s deleted with your account (see Data deletion).</p>

      <h2 id="use">3. How we use it</h2>
      <ul>
        <li>To sign you in and keep you signed in.</li>
        <li>To make your ads, product photos and tool results.</li>
        <li>To run your plan: count the ads you make each month, take payment and send receipts.</li>
        <li>To answer your emails and send important account messages, such as billing or policy changes.</li>
        <li>To prevent abuse: enforcing free limits, stopping fraud and keeping the service secure.</li>
        <li>To understand, in aggregate, which features are used, so we can improve burrow.</li>
      </ul>
      <p>We don&apos;t use your uploads, products or ads to train AI models, and we don&apos;t sell or rent your information to anyone.</p>

      <h2 id="stored">4. Where your ads are kept</h2>
      <p>Your chats and the ads you make are saved in your own browser on your device (browser storage), so you can come back to them. We don&apos;t keep a library of your ads on our servers. If you clear your browser data or switch devices, that history is gone, so download the ads you want to keep. Uploads and tool inputs pass through our servers only to make your result and are not stored by us afterwards, apart from short-lived technical logs.</p>

      <h2 id="ai">5. AI and service providers</h2>
      <p>To make your results, the inputs needed for that request (for example your product photo and brief) are sent to the provider doing the work. They process it on our behalf to provide the service.</p>
      <table className="lg-table">
        <thead><tr><th>Provider</th><th>What for</th></tr></thead>
        <tbody>
          <tr><td>Google</td><td>Sign-in, and Gemini AI for ad copy, research with Google Search in our free tools, and some images</td></tr>
          <tr><td>OpenAI</td><td>AI images and product photos, and some AI text (reading product photos, briefs and ad copy). OpenAI may use these requests to improve its models.</td></tr>
          <tr><td>Cloudflare</td><td>AI product photos (Workers AI)</td></tr>
          <tr><td>Vercel</td><td>Hosting the website and app</td></tr>
          <tr><td>Supabase</td><td>Our database of accounts and sign-ins</td></tr>
          <tr><td>Google Analytics</td><td>Usage statistics (see &quot;Usage analytics&quot;)</td></tr>
          <tr><td>Razorpay</td><td>Payments and subscriptions</td></tr>
          <tr><td>Puter</td><td>Only if you choose a &quot;Free test&quot; engine: images are made under your own Puter account and Puter&apos;s own terms</td></tr>
        </tbody>
      </table>

      <h2 id="links">6. Product links you paste</h2>
      <p>When you paste a link, burrow opens that public web page to read the product name, photo, price and colours. Only paste links to products you sell or have the right to advertise.</p>

      <h2 id="cookies">7. Cookies and browser storage</h2>
      <p>We use a few cookies that are needed for burrow to work, and Google Analytics cookies to count visits and usage. We don&apos;t use advertising cookies.</p>
      <table className="lg-table">
        <thead><tr><th>Name</th><th>What it does</th><th>How long</th></tr></thead>
        <tbody>
          <tr><td>ms_session</td><td>Keeps you signed in (signed so it can&apos;t be faked)</td><td>30 days</td></tr>
          <tr><td>ms_oauth</td><td>Protects the Google sign-in step</td><td>10 minutes</td></tr>
          <tr><td>bt_free</td><td>Remembers that this browser used its free tool run</td><td>12 months</td></tr>
          <tr><td>ms_evt</td><td>Tells our analytics once whether you just signed up or signed in</td><td>5 minutes</td></tr>
          <tr><td>ms_vid</td><td>A random visitor ID, so visits before and after signing in count as one person</td><td>13 months</td></tr>
          <tr><td>_ga, _ga_*</td><td>Google Analytics: counts visits and usage with a random ID</td><td>Up to 2 years</td></tr>
          <tr><td>Browser storage</td><td>Your ad history, settings and the intro you&apos;ve already seen</td><td>Until you clear it</td></tr>
        </tbody>
      </table>

      <h2 id="share">8. When we share information</h2>
      <ul>
        <li>With the service providers listed above, only as needed to run burrow.</li>
        <li>When the law requires it, for example a valid order from a court or government authority.</li>
        <li>To protect burrow, our users or the public from fraud, abuse or harm.</li>
        <li>If burrow is merged or sold, with the new owner, who must keep protecting your information under this policy.</li>
      </ul>

      <h2 id="keep">9. How long we keep it</h2>
      <ul>
        <li>Account details: while your account is active, and deleted within 30 days after you ask us to delete your account.</li>
        <li>Payment and invoice records: for as long as Indian tax and accounting law requires (currently up to 8 years).</li>
        <li>Sign-in history: while your account is active, deleted with your account.</li>
        <li>Technical logs: usually up to 30 days.</li>
        <li>Google Analytics data: 14 months, then deleted by Google.</li>
        <li>Your ad history: in your browser, until you clear it.</li>
      </ul>

      <h2 id="security">10. Security</h2>
      <p>burrow runs over HTTPS. Sign-in sessions are signed so they can&apos;t be forged, payments are handled by Razorpay, and access to our systems is limited to people who need it. No system is perfectly secure; if we learn of a breach that affects you, we will tell you and the authorities as the law requires.</p>

      <h2 id="rights">11. Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>tell you what personal data we hold about you and how we use it;</li>
        <li>correct or update it;</li>
        <li>delete your account and personal data;</li>
        <li>withdraw your consent (this means we can no longer provide the service to you);</li>
        <li>nominate someone to act for you if you&apos;re unable to.</li>
      </ul>
      <p>Email <Mail /> from the email on your account. We&apos;ll reply within 30 days. You can also complain to the Data Protection Board of India.</p>

      <h2 id="children">12. Children</h2>
      <p>burrow is for businesses and is meant for people aged 18 and over. We don&apos;t knowingly collect data from children. If you believe a child has signed up, email us and we&apos;ll delete the account.</p>

      <h2 id="transfers">13. Processing outside India</h2>
      <p>burrow is run from India, but some of our providers process data on servers in other countries, such as the United States. They are bound to protect it and to use it only to provide their service to us.</p>

      <h2 id="changes">14. Changes to this policy</h2>
      <p>If we change this policy, we&apos;ll update the date at the top. If the change is significant, we&apos;ll also tell you by email or in the app before it takes effect.</p>

      <h2 id="contact">15. Contact and grievances</h2>
      <div className="lg-card">
        <p><b>{OPERATOR}</b>, {CITY}</p>
        <p>Email: <Mail /></p>
        <p><b>Grievance Officer:</b> Grievance Officer, {OPERATOR}, reachable at <Mail /> with the subject line &quot;Grievance&quot;. We acknowledge grievances within 48 hours and resolve them within 15 days.</p>
      </div>
    </LegalPage>
  );
}
