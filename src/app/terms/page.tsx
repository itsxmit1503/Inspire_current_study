import React from "react";
import { PolicyShell } from "@/components/PolicyShell";

export default function TermsPage() {
  return (
    <PolicyShell
      title="Terms & Conditions"
      subtitle="Effective Date: December 20, 2026"
    >
      <p>
        By accessing <strong>Inspire Current Study</strong>, you agree to use
        our current affairs articles, quizzes, and downloadable PDFs solely for
        personal, non-commercial exam preparation.
      </p>
      <h2 className="text-base font-extrabold pt-2">
        1. Intellectual Property
      </h2>
      <p>
        All curated study notes, monthly compilations, and e-books remain the
        intellectual property of Inspire Current Study. Unauthorized
        redistribution or commercial resale is prohibited.
      </p>
      <h2 className="text-base font-extrabold pt-2">
        2. Digital Purchases &amp; Refunds
      </h2>
      <p>
        Paid E-Books and PDF compilations are digital goods unlocked
        immediately upon verified payment. If you face any technical download
        issue, contact{" "}
        <a
          href="mailto:Inspirecurrentstudy01@gmail.com"
          className="text-[var(--primary)] underline"
        >
          Inspirecurrentstudy01@gmail.com
        </a>
        .
      </p>
    </PolicyShell>
  );
}
