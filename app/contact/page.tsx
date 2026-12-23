import LegalPage, { BUSINESS, CONTACT_EMAIL } from "@/components/legal/LegalPage";
export const metadata = { title: "Contact · makestatics" };
export default function Contact() {
  return (
    <LegalPage title="Contact us" updated="23 December 2026">
      <p>Questions, feedback, a bug, or want a format we don&apos;t have yet? We read every message.</p>
      <h2>Email</h2>
      <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We reply within [1 working day].</p>
      <h2>Business details</h2>
      <p>{BUSINESS}<br />[Registered address]<br />[Phone number]</p>
    </LegalPage>
  );
}
