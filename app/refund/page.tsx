import LegalPage, { CONTACT_EMAIL } from "@/components/legal/LegalPage";
export const metadata = { title: "Refund and cancellation policy · makestatics" };
export default function Refund() {
  return (
    <LegalPage title="Refunds and cancellation" updated="23 December 2026">
      <h2>Cancel anytime</h2>
      <p>You can cancel a paid plan whenever you like. You keep your plan until the end of the month you paid for, and you won&apos;t be charged again.</p>
      <h2>Refunds</h2>
      <p>[Choose one and edit:] If you&apos;re unhappy, email {CONTACT_EMAIL} within [7] days of a payment and we&apos;ll refund it in full if you&apos;ve used fewer than [10] ads in that month. Approved refunds reach your original payment method within [5–7] working days.</p>
      <h2>Failed or double payments</h2>
      <p>If you were charged twice or charged for a failed payment, email us with the payment reference and we&apos;ll refund the extra amount.</p>
      <h2>Delivery</h2>
      <p>makestatics is a digital service. Your plan starts as soon as the payment succeeds; nothing is shipped.</p>
    </LegalPage>
  );
}
