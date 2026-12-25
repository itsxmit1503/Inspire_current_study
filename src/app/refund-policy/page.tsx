"use client";

import React from "react";
import { PolicyShell } from "@/components/PolicyShell";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function RefundPolicyPage() {
  const [lang] = useGlobalLang();
  const isHi = lang === "hi";

  return (
    <PolicyShell
      title="Refund & Cancellation Policy"
      titleHi="रिफंड और रद्दीकरण नीति (Refund Policy)"
      subtitle="Digital E-Books, Revision PDFs, PPTX Slides, and Typing Pro Memberships"
      subtitleHi="डिजिटल ई-बुक्स, रिवीज़न PDFs, PPTX और Typing Pro मेंबरशिप"
    >
      {isHi ? (
        <>
          <p>
            <strong>Inspire Current Study</strong> डिजिटल अध्ययन सामग्री
            (ई-बुक्स, रिवीज़न PDFs, PPTX स्लाइड्स) और ऑनलाइन Typing Pro / टेस्ट
            सीरीज़ पास प्रदान करता है।
          </p>

          <h2 className="text-base font-extrabold pt-2">
            1. डिजिटल उत्पाद (Non-Refundable Policy)
          </h2>
          <p>
            चूँकि डिजिटल ई-बुक्स/PDFs और Typing Pro एक्सेस पेमेंट की पुष्टि के
            तुरंत बाद अनलॉक हो जाते हैं, इसलिए एक बार एक्सेस या डाउनलोड किए जाने
            के बाद ऑर्डर सामान्यतः नॉन-रिफंडेबल होते हैं।
          </p>

          <h2 className="text-base font-extrabold pt-2">
            2. डुप्लिकेट पेमेंट या तकनीकी त्रुटि (7 दिनों के भीतर)
          </h2>
          <p>
            यदि एक ही ऑर्डर के लिए आपका पैसा दो बार कट गया हो, या Razorpay/UPI
            पेमेंट सफल होने के बाद भी आपका ई-बुक/पास अनलॉक न हुआ हो, तो कृपया{" "}
            <strong>7 दिनों के भीतर</strong> अपना{" "}
            <strong>Razorpay Order ID / Payment ID</strong> (या UPI UTR नंबर)
            लिखकर{" "}
            <a
              href="mailto:Inspirecurrentstudy01@gmail.com"
              className="text-[var(--primary)] font-bold hover:underline"
            >
              Inspirecurrentstudy01@gmail.com
            </a>{" "}
            पर ईमेल करें। सत्यापित रिफंड 5–7 कार्य दिवसों में मूल पेमेंट माध्यम
            में वापस कर दिए जाते हैं।
          </p>

          <h2 className="text-base font-extrabold pt-2">3. रद्दीकरण (Cancellation)</h2>
          <p>
            Typing Pro पास वन-टाइम प्रीपेड पास हैं (कोई ऑटो-रिन्यूअल नहीं), इसलिए
            अवधि समाप्त होने के बाद आपसे स्वतः कोई शुल्क नहीं काटा जाएगा।
          </p>
        </>
      ) : (
        <>
          <p>
            At <strong>Inspire Current Study</strong>, we provide digital study
            materials (E-Books, Revision PDFs, PPTX slide decks) and online
            Typing Pro / Test Series memberships.
          </p>

          <h2 className="text-base font-extrabold pt-2">1. Digital Products</h2>
          <p>
            Because digital E-Books/PDFs and Typing Pro access are delivered
            instantly upon payment confirmation, completed orders are
            non-refundable once accessed or downloaded.
          </p>

          <h2 className="text-base font-extrabold pt-2">
            2. Duplicate Payments, Failed Delivery &amp; Technical Errors
          </h2>
          <p>
            If your account was debited twice for the same order, if delivery
            failed after a successful debit, or if a technical error prevented
            access, please email{" "}
            <a
              href="mailto:Inspirecurrentstudy01@gmail.com"
              className="text-[var(--primary)] font-bold hover:underline"
            >
              Inspirecurrentstudy01@gmail.com
            </a>{" "}
            with your <strong>Razorpay Order ID / Payment ID</strong> (or UPI
            UTR) within <strong>7 days</strong>. Verified duplicate or failed
            transactions are refunded within 5–7 business days to the original
            payment method.
          </p>

          <h2 className="text-base font-extrabold pt-2">3. Cancellation</h2>
          <p>
            Typing Pro passes are one-time prepaid passes with no auto-renewal,
            so you will never be charged automatically after expiry.
          </p>
        </>
      )}
    </PolicyShell>
  );
}
