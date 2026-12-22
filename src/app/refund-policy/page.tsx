import React from "react";
import { PolicyShell } from "@/components/PolicyShell";

export default function RefundPolicyPage() {
  return (
    <PolicyShell
      title="Refund & Cancellation Policy"
      subtitle="Digital E-Books, Revision PDFs, PPTX Slides, and Typing Pro Memberships"
    >
      <p>
        At <strong>Inspire Current Study</strong>, we provide digital study
        materials (E-Books, Revision PDFs, PPTX slide decks) and online Typing
        Pro test memberships.
      </p>

      <h2 className="text-base font-extrabold pt-2">1. Digital Products</h2>
      <p>
        Because digital E-Books/PDFs and Typing Pro access are delivered
        instantly upon payment confirmation, completed orders are generally
        non-refundable once accessed or downloaded.
      </p>

      <h2 className="text-base font-extrabold pt-2">
        2. Duplicate Payments &amp; Failed Unlocks
      </h2>
      <p>
        If your account was debited twice for the same order, or if a verified
        UPI/Razorpay payment did not unlock your E-Book or Typing Pro pass,
        please email{" "}
        <a
          href="mailto:Inspirecurrentstudy01@gmail.com"
          className="text-[var(--primary)] font-bold hover:underline"
        >
          Inspirecurrentstudy01@gmail.com
        </a>{" "}
        with your Order ID / UTR reference within 7 days. Verified duplicate
        charges are refunded within 5–7 business days to the original payment
        method.
      </p>

      <h2 className="text-base font-extrabold pt-2">3. Cancellation</h2>
      <p>
        Typing Pro passes are one-time prepaid passes (no auto-renewal), so you
        will never be charged automatically after expiry.
      </p>
    </PolicyShell>
  );
}
