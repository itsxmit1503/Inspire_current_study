import React from "react";
import { PolicyShell } from "@/components/PolicyShell";

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell
      title="Privacy Policy"
      subtitle="Effective Date: December 20, 2026"
    >
      <p>
        At <strong>Inspire Current Study</strong>, we respect your privacy and
        are committed to protecting the personal information you share with us.
      </p>
      <h2 className="text-base font-extrabold pt-2">
        1. Information We Collect
      </h2>
      <p>
        When you register for an account, subscribe to daily PDF alerts, or
        purchase an E-Book, we collect your name, email address, and optional
        phone number. Payment processing is handled securely by Razorpay—we do
        not store card or UPI credentials on our servers.
      </p>
      <h2 className="text-base font-extrabold pt-2">
        2. Cookies &amp; Authentication
      </h2>
      <p>
        We use strictly necessary <code>HttpOnly</code>, <code>Secure</code>{" "}
        session cookies to keep you signed in safely. Bookmarked articles are
        stored locally in your browser.
      </p>
      <h2 className="text-base font-extrabold pt-2">
        3. Third-Party Services &amp; Advertising
      </h2>
      <p>
        We may use Google AdSense or analytics tools in accordance with
        applicable guidelines. Third-party vendors may use cookies to serve
        relevant educational content or ads.
      </p>
      <h2 className="text-base font-extrabold pt-2">4. Contact</h2>
      <p>
        For privacy inquiries, email{" "}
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
