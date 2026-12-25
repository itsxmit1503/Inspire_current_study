"use client";

import React from "react";
import { PolicyShell } from "@/components/PolicyShell";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function PrivacyPolicyPage() {
  const [lang] = useGlobalLang();
  const isHi = lang === "hi";

  return (
    <PolicyShell
      title="Privacy Policy"
      titleHi="गोपनीयता नीति (Privacy Policy)"
      subtitle="Effective Date: December 20, 2026"
      subtitleHi="प्रभावी तिथि: 20 दिसंबर 2026"
    >
      {isHi ? (
        <>
          <p>
            <strong>Inspire Current Study</strong> में हम आपकी गोपनीयता का
            सम्मान करते हैं और आपके द्वारा साझा की गई व्यक्तिगत जानकारी की सुरक्षा
            के लिए प्रतिबद्ध हैं।
          </p>
          <h2 className="text-base font-extrabold pt-2">
            1. हम कौन-सी जानकारी एकत्र करते हैं
          </h2>
          <p>
            अकाउंट बनाते समय, दैनिक PDF अलर्ट सब्सक्राइब करते समय या ई-बुक/टेस्ट
            सीरीज़ खरीदते समय हम आपका नाम, ईमेल पता और वैकल्पिक मोबाइल नंबर
            एकत्र करते हैं। सभी पेमेंट Razorpay द्वारा सुरक्षित रूप से प्रोसेस किए
            जाते हैं — हम आपके कार्ड या UPI विवरण अपने सर्वर पर सेव नहीं करते।
          </p>
          <h2 className="text-base font-extrabold pt-2">
            2. कुकीज़, लोकल स्टोरेज और बॉट सुरक्षा
          </h2>
          <p>
            हम सुरक्षित लॉगिन सेशन के लिए <code>HttpOnly</code>,{" "}
            <code>Secure</code> सेशन कुकीज़ का उपयोग करते हैं। आपकी थीम
            (Light/Dark), भाषा (हिं/EN) और बुकमार्क की पसंद आपके ब्राउज़र के{" "}
            <code>localStorage</code> में सेव रहती है। लॉगिन, रजिस्ट्रेशन और
            संपर्क फ़ॉर्म को स्पैम व बॉट्स से बचाने के लिए{" "}
            <strong>Cloudflare Turnstile</strong> का उपयोग किया जाता है।
          </p>
          <h2 className="text-base font-extrabold pt-2">
            3. डेटा हटाना और संपर्क
          </h2>
          <p>
            यदि आप अपना अकाउंट या व्यक्तिगत डेटा हटाना चाहते हैं, या गोपनीयता
            संबंधी कोई प्रश्न पूछना चाहते हैं, तो कृपया{" "}
            <a
              href="mailto:Inspirecurrentstudy01@gmail.com"
              className="text-[var(--primary)] underline"
            >
              Inspirecurrentstudy01@gmail.com
            </a>{" "}
            पर ईमेल करें।
          </p>
        </>
      ) : (
        <>
          <p>
            At <strong>Inspire Current Study</strong>, we respect your privacy
            and are committed to protecting the personal information you share
            with us.
          </p>
          <h2 className="text-base font-extrabold pt-2">
            1. Information We Collect
          </h2>
          <p>
            When you register for an account, subscribe to daily PDF alerts, or
            purchase an E-Book or Pro pass, we collect your name, email address,
            and optional phone number. All payments are processed securely by{" "}
            <strong>Razorpay</strong> — we never store card or UPI credentials
            on our servers.
          </p>
          <h2 className="text-base font-extrabold pt-2">
            2. Cookies, Local Storage &amp; Bot Protection
          </h2>
          <p>
            We use strictly necessary <code>HttpOnly</code>, <code>Secure</code>{" "}
            session cookies to keep you signed in safely. Your theme
            (light/dark), language preference (EN/HI), and bookmarked articles are
            stored in browser <code>localStorage</code>. Forms are protected
            against automated abuse using <strong>Cloudflare Turnstile</strong>.
          </p>
          <h2 className="text-base font-extrabold pt-2">
            3. Data Deletion &amp; Contact
          </h2>
          <p>
            To request deletion of your account data or for any privacy
            inquiries, please email{" "}
            <a
              href="mailto:Inspirecurrentstudy01@gmail.com"
              className="text-[var(--primary)] underline"
            >
              Inspirecurrentstudy01@gmail.com
            </a>
            .
          </p>
        </>
      )}
    </PolicyShell>
  );
}
