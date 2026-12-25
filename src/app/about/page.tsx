import React from "react";
import { PolicyShell } from "@/components/PolicyShell";

export default function AboutPage() {
  return (
    <PolicyShell
      title="About Inspire Current Study"
      subtitle="One Step to Success... · Bilingual Competitive Exam & Current Affairs Platform"
    >
      <p>
        <strong>Inspire Current Study</strong> is a bilingual (Hindi + English)
        learning platform dedicated to helping aspirants prepare for Indian
        government competitive examinations including{" "}
        <strong>
          MPPSC Prelims, MP Police (SI, ASI, Constable), UP Police, Railways
          (NTPC Undergraduate &amp; Graduate, ALP, Technician), and SSC CGL
        </strong>
        .
      </p>
      <p>
        Our mission—<em>&ldquo;रोज़ पढ़ो, आगे बढ़ो&rdquo;</em>—focuses on
        concise daily current affairs briefings, curated monthly revision PDFs,
        subject-wise e-books, interactive MCQ quizzes, and timely exam calendar
        updates.
      </p>
      <h2 className="text-base font-extrabold pt-2">Official Channels</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Email:{" "}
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
