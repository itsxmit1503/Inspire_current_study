"use client";

import React from "react";
import { PolicyShell } from "@/components/PolicyShell";
import { DEFAULT_DISCLAIMER_EN, DEFAULT_DISCLAIMER_HI } from "@/data/mockContent";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function DisclaimerPage() {
  const [lang] = useGlobalLang();
  const isHi = lang === "hi";

  return (
    <PolicyShell
      title="Disclaimer"
      titleHi="अस्वीकरण (Disclaimer)"
      subtitle="Educational & Fair-Use Copyright Notice"
      subtitleHi="शैक्षिक और कॉपीराइट फेयर-यूज़ सूचना"
    >
      {isHi ? (
        <>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs sm:text-sm font-medium leading-relaxed">
            {DEFAULT_DISCLAIMER_HI}
          </div>
          <p>
            <strong>Inspire Current Study</strong> एक स्वतंत्र शैक्षिक संसाधन है
            और यह किसी भी सरकारी विभाग या परीक्षा बोर्ड (जैसे SSC, RRB, MPPSC,
            MPESB, UPPRPB, CAPF, CRPF, SSB या CPCT) से संबद्ध नहीं है।
          </p>
          <p>
            छात्रों को सलाह दी जाती है कि वे किसी भी आवेदन, पात्रता नियम, शुल्क
            या परीक्षा तिथि की पुष्टि संबंधित आधिकारिक भर्ती वेबसाइट से अवश्य
            करें।
          </p>
        </>
      ) : (
        <>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs sm:text-sm font-medium leading-relaxed">
            {DEFAULT_DISCLAIMER_EN}
          </div>
          <p>
            <strong>Inspire Current Study</strong> is an independent educational
            resource and is not affiliated with, endorsed by, or connected to any
            government department or recruitment board (such as SSC, RRB, MPPSC,
            MPESB, UPPRPB, CAPF, CRPF, SSB, or CPCT).
          </p>
          <p>
            While we strive for accuracy in current affairs notes and exam
            calendar summaries, candidates are advised to verify official
            notifications, eligibility rules, and schedules directly on the
            respective official recruitment websites.
          </p>
        </>
      )}
    </PolicyShell>
  );
}
