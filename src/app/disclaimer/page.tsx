import React from "react";
import { PolicyShell } from "@/components/PolicyShell";

export default function DisclaimerPage() {
  return (
    <PolicyShell
      title="Disclaimer"
      subtitle="Educational & Exam Information Notice"
    >
      <p>
        The information, exam dates, syllabus summaries, and current affairs
        notes published on <strong>Inspire Current Study</strong> are compiled
        for general educational and competitive exam preparation purposes.
      </p>
      <p>
        While we strive for accuracy, candidates are strongly advised to verify
        official notifications, eligibility rules, and exam schedules directly on
        the respective government recruitment websites (such as MPPSC, MPESB,
        SSC, RRB, and UPPRPB).
      </p>
      <p>
        Inspire Current Study is an independent educational portal and is not
        affiliated with any government department or recruitment board.
      </p>
    </PolicyShell>
  );
}
