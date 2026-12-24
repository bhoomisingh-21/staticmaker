import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CITY, Mail, OPERATOR } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Cancellation & refund policy · burrow", description: "Cancel your burrow plan anytime. You keep it until the end of the month you paid for and you won't be charged again." };

const TOC: [string, string][] = [["anytime", "Cancel anytime"], ["how", "How to cancel"], ["after", "What happens after"], ["refunds", "Refunds"], ["mistakes", "Billing mistakes"], ["free", "Free plan and free tools"], ["delivery", "Delivery"], ["contact", "Contact"]];

export default function Refund() {
  return (
    <LegalPage title="Cancellation & refund policy" toc={TOC} intro={<>
      <p><b>The short version:</b> cancel whenever you like. You keep your plan until the end of the month you&apos;ve paid for, and you won&apos;t be charged again. We don&apos;t refund payments already made, except for billing mistakes.</p>
    </>}>
      <h2 id="anytime">1. Cancel anytime</h2>
      <p>Creator and Studio plans are monthly subscriptions that renew automatically. There&apos;s no lock-in and no cancellation fee. You can cancel at any time, on any day of your billing month.</p>

      <h2 id="how">2. How to cancel</h2>
      <ul>
        <li>Cancel from your plan settings in burrow, or</li>
        <li>email <Mail /> from the email on your account with the subject &quot;Cancel my plan&quot;.</li>
      </ul>
      <p>We confirm every cancellation by email. To make sure you aren&apos;t charged again, cancel at least 24 hours before your next billing date.</p>

      <h2 id="after">3. What happens after you cancel</h2>
      <ul>
        <li>Your paid plan stays active until the end of the billing period you&apos;ve already paid for. You can keep making ads until then.</li>
        <li>No further payments are taken. Razorpay stops the subscription, and the next renewal doesn&apos;t happen.</li>
        <li>When the period ends, your account moves to the Free plan. Your ad history stays in your browser.</li>
        <li>You can start a paid plan again whenever you like.</li>
      </ul>

      <h2 id="refunds">4. Refunds</h2>
      <p>Because you keep full access until the end of the period you paid for, we don&apos;t give refunds or part-refunds for the current month, for unused ads, or for cancelling partway through a month. Unused ads don&apos;t carry over to the next month.</p>

      <h2 id="mistakes">5. Billing mistakes</h2>
      <p>We will fully refund a payment if:</p>
      <ul>
        <li>you were charged twice for the same period;</li>
        <li>you were charged after you had cancelled in time; or</li>
        <li>you were charged because of a technical error on our side.</li>
      </ul>
      <p>Email <Mail /> within 30 days of the charge with your registered email and the Razorpay payment ID or a screenshot of the charge. Once approved, the refund goes back to your original payment method, usually within 5 to 7 working days, depending on your bank. The same applies if we close your account without you having broken our <Link href="/terms">terms of use</Link>.</p>

      <h2 id="free">6. Free plan and free tools</h2>
      <p>The Free plan and our free tools cost nothing, so there&apos;s nothing to cancel or refund.</p>

      <h2 id="delivery">7. Delivery</h2>
      <p>burrow is an online service. Nothing is shipped: your plan is active as soon as payment succeeds, and your ads are ready to download in the app.</p>

      <h2 id="contact">8. Contact</h2>
      <div className="lg-card"><p><b>{OPERATOR}</b>, {CITY}</p><p>Billing questions: <Mail /> (we reply within 2 working days)</p></div>
    </LegalPage>
  );
}
