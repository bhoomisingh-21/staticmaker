import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CITY, CONTACT_EMAIL, Mail, OPERATOR } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Contact us · burrow", description: "Get in touch with burrow for help, billing, privacy or grievances." };

export default function Contact() {
  return (
    <LegalPage title="Contact us" intro={<><p>A real human reads every email. We reply within 2 working days, usually sooner.</p></>}>
      <div className="lg-card">
        <p><b>Email</b></p>
        <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
      <h2>What to write to us about</h2>
      <ul>
        <li><b>Help with burrow:</b> tell us what you were making, and add a screenshot if you can.</li>
        <li><b>Billing and cancelling:</b> use the email on your account, and include the Razorpay payment ID if it&apos;s about a charge. See our <Link href="/refund">cancellation and refund policy</Link>.</li>
        <li><b>Privacy and your data:</b> to see, correct or delete your data. See our <Link href="/privacy">privacy policy</Link>.</li>
        <li><b>Partnerships and agencies:</b> tell us about your brands and how many ads you make a month.</li>
      </ul>
      <h2>Grievance Officer</h2>
      <p>Under India&apos;s Information Technology Act, 2000 and Digital Personal Data Protection Act, 2023, you can raise a complaint with our Grievance Officer at <Mail /> with the subject line &quot;Grievance&quot;. We acknowledge grievances within 48 hours and resolve them within 15 days.</p>
      <h2>Company</h2>
      <p>{OPERATOR}<br />{CITY}</p>
    </LegalPage>
  );
}
