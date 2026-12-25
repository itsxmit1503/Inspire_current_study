"use client";

import React from "react";
import { PolicyShell } from "@/components/PolicyShell";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function AboutPage() {
  const [lang] = useGlobalLang();
  const isHi = lang === "hi";

  return (
    <PolicyShell
      title="About Inspire Current Study"
      titleHi="Inspire Current Study — हमारे बारे में"
      subtitle="One Step to Success... · Bilingual Competitive Exam & Current Affairs Platform"
      subtitleHi="One Step to Success... · द्विभाषी प्रतियोगी परीक्षा और करेंट अफेयर्स मंच"
    >
      {isHi ? (
        <>
          <p>
            <strong>Inspire Current Study</strong> एक द्विभाषी (हिंदी + अंग्रेज़ी)
            ऑनलाइन अध्ययन मंच है, जिसे भारतीय सरकारी प्रतियोगी परीक्षाओं की तैयारी
            करने वाले छात्रों के लिए बनाया गया है — जिनमें{" "}
            <strong>
              SSC (CGL, CHSL), Railways (NTPC, ALP, RPF), MP Police (SI, ASI,
              Constable), CPCT, CAPF / BSF HCM, CRPF HCM, SSB HCM, MPPSC और UP
              Police
            </strong>{" "}
            शामिल हैं।
          </p>
          <p>
            हमारा मिशन—<em>&ldquo;रोज़ पढ़ो, आगे बढ़ो&rdquo;</em>—हर छात्र तक
            सरल, सटीक और किफ़ायती अध्ययन सामग्री पहुँचाना है: दैनिक करेंट
            अफेयर्स, द्विभाषी हिंदी/अंग्रेज़ी टाइपिंग अभ्यास, परीक्षा-वार टेस्ट
            सीरीज़, फ्री अभ्यास PDFs, मासिक ई-बुक्स और समय पर एग्जाम कैलेंडर
            अपडेट्स।
          </p>
          <h2 className="text-base font-extrabold pt-2">आधिकारिक माध्यम</h2>
        </>
      ) : (
        <>
          <p>
            <strong>Inspire Current Study</strong> is a bilingual (Hindi +
            English) learning platform dedicated to helping aspirants prepare for
            Indian government competitive examinations including{" "}
            <strong>
              SSC (CGL, CHSL), Railways (NTPC, ALP, RPF), MP Police (SI, ASI,
              Constable), CPCT, CAPF / BSF HCM, CRPF HCM, SSB HCM, MPPSC, and UP
              Police
            </strong>
            .
          </p>
          <p>
            Our mission—<em>&ldquo;रोज़ पढ़ो, आगे बढ़ो&rdquo;</em>—focuses on
            accessible, exam-oriented study material: daily current affairs
            briefings, bilingual typing practice, exam-wise test series,
            curated monthly PDFs &amp; e-books, interactive MCQ quizzes, and
            timely exam calendar updates.
          </p>
          <h2 className="text-base font-extrabold pt-2">Official Channels</h2>
        </>
      )}

      <ul className="list-disc pl-5 space-y-1.5">
        <li>
          {isHi ? "ईमेल:" : "Email:"}{" "}
          <a
            href="mailto:Inspirecurrentstudy01@gmail.com"
            className="text-[var(--primary)] underline"
          >
            Inspirecurrentstudy01@gmail.com
          </a>
        </li>
        <li>
          Telegram:{" "}
          <a
            href="https://t.me/InspireCurrentStudy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--primary)] underline"
          >
            t.me/InspireCurrentStudy
          </a>
        </li>
        <li>
          YouTube:{" "}
          <a
            href="https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--primary)] underline"
          >
            Inspire Current Study YouTube
          </a>
        </li>
      </ul>
    </PolicyShell>
  );
}
