"use client";

import React from "react";
import { PolicyShell } from "@/components/PolicyShell";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function TermsPage() {
  const [lang] = useGlobalLang();
  const isHi = lang === "hi";

  return (
    <PolicyShell
      title="Terms & Conditions"
      titleHi="नियम एवं शर्तें (Terms & Conditions)"
      subtitle="Effective Date: December 20, 2026"
      subtitleHi="प्रभावी तिथि: 20 दिसंबर 2026"
    >
      {isHi ? (
        <>
          <p>
            <strong>Inspire Current Study</strong> का उपयोग करके आप इस बात से
            सहमत होते हैं कि हमारे करेंट अफेयर्स लेख, क्विज़, टाइपिंग टेस्ट और
            डाउनलोड करने योग्य PDFs का उपयोग केवल व्यक्तिगत, गैर-व्यावसायिक
            परीक्षा तैयारी के लिए किया जाएगा।
          </p>
          <h2 className="text-base font-extrabold pt-2">
            1. अकाउंट की ज़िम्मेदारी और व्यक्तिगत उपयोग
          </h2>
          <p>
            अपने लॉगिन विवरण की सुरक्षा बनाए रखना आपकी ज़िम्मेदारी है। खरीदी गई
            ई-बुक्स, PDFs और Typing Pro पास केवल एकल छात्र के व्यक्तिगत उपयोग
            के लिए हैं — अकाउंट साझा करना, पुनर्वितरण या व्यावसायिक बिक्री वर्जित
            है।
          </p>
          <h2 className="text-base font-extrabold pt-2">2. बौद्धिक संपदा</h2>
          <p>
            सभी अध्ययन नोट्स, मासिक संकलन, टाइपिंग पैसेज और ई-बुक्स Inspire
            Current Study की बौद्धिक संपदा हैं। बिना अनुमति कॉपी या पुनर्विक्रय
            करना प्रतिबंधित है।
          </p>
          <h2 className="text-base font-extrabold pt-2">
            3. प्लेटफॉर्म उपलब्धता और नियम उल्लंघन
          </h2>
          <p>
            हम सेवाओं को निरंतर उपलब्ध रखने का प्रयास करते हैं, लेकिन रखरखाव के
            दौरान अस्थायी रुकावट संभव है। दुरुपयोग, बॉट हमले या शर्तों के
            उल्लंघन की स्थिति में हम संबंधित अकाउंट को निलंबित करने का अधिकार
            सुरक्षित रखते हैं। सहायता के लिए{" "}
            <a
              href="mailto:Inspirecurrentstudy01@gmail.com"
              className="text-[var(--primary)] underline"
            >
              Inspirecurrentstudy01@gmail.com
            </a>{" "}
            पर संपर्क करें।
          </p>
        </>
      ) : (
        <>
          <p>
            By accessing <strong>Inspire Current Study</strong>, you agree to
            use our current affairs articles, quizzes, typing tests, and
            downloadable PDFs solely for personal, non-commercial exam
            preparation.
          </p>
          <h2 className="text-base font-extrabold pt-2">
            1. Account Responsibility &amp; Personal Use
          </h2>
          <p>
            You are responsible for keeping your account credentials secure.
            Purchased E-Books, PDFs, and Typing Pro / Test Series passes are
            licensed strictly for single-student personal use — sharing
            accounts, redistributing files, or commercial resale is prohibited.
          </p>
          <h2 className="text-base font-extrabold pt-2">
            2. Intellectual Property
          </h2>
          <p>
            All curated study notes, monthly compilations, test series, and
            e-books remain the intellectual property of Inspire Current Study.
          </p>
          <h2 className="text-base font-extrabold pt-2">
            3. Platform Availability &amp; Abuse Policy
          </h2>
          <p>
            We strive to keep the platform available at all times, subject to
            occasional maintenance. We reserve the right to suspend accounts
            involved in abuse, automated scraping, or violation of these terms.
            For support, email{" "}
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
