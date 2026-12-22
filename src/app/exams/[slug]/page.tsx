"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  IndianRupee,
  Users,
} from "lucide-react";
import { EXAM_CALENDAR, ExamCalendarEntry } from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";

function ExamDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug || "");
  const [exam, setExam] = useState<ExamCalendarEntry | null>(() => {
    return (
      EXAM_CALENDAR.find((e) => e.slug === slug || e.id === slug) || null
    );
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as { exams?: ExamCalendarEntry[] };
        const found = (data.exams || []).find(
          (e) => e.slug === slug || e.id === slug
        );
        if (found) setExam(found);
      } catch {
        // Keep static fallback
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (!exam && !loading) {
    return (
      <InnerPageShell title="Exam Alert" backHref="/#exams" backLabel="Exams">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow">
          <h1 className="text-xl font-extrabold">Exam / Job Alert Not Found</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            This job alert may have been updated or removed.
          </p>
          <Link
            href="/#exams"
            className="mt-4 inline-flex rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white"
          >
            View All Exams
          </Link>
        </div>
      </InnerPageShell>
    );
  }

  if (!exam) {
    return (
      <InnerPageShell title="Exam Alert" backHref="/#exams" backLabel="Exams">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
          Loading job alert details...
        </div>
      </InnerPageShell>
    );
  }

  const datesRows = [
    { label: "Application Begin", val: exam.startDate || exam.expectedDate },
    { label: "Last Date to Apply", val: exam.lastDateToApply || "To be notified" },
    { label: "Fee Payment Last Date", val: exam.feeLastDate || "As per schedule" },
    { label: "Correction Window", val: exam.correctionDate || "—" },
    { label: "Exam Date", val: exam.examDate || exam.expectedDate },
    { label: "Admit Card Available", val: exam.admitCardDate || "Before Exam" },
    { label: "Result Declared", val: exam.resultDate || "After Exam" },
  ];

  const actionLinks = [
    { label: "Apply Online", url: exam.applyOnlineUrl, primary: true },
    { label: "Download Notification PDF", url: exam.notificationPdfUrl, primary: false },
    { label: "Download Syllabus", url: exam.syllabusPdfUrl, primary: false },
    { label: "Admit Card", url: exam.admitCardUrl, primary: false },
    { label: "Check Result", url: exam.resultUrl, primary: false },
    { label: "Official Website", url: exam.officialWebsiteUrl, primary: false },
  ].filter((l) => Boolean(l.url));

  return (
    <InnerPageShell title={exam.alertType || "Job Alert"} backHref="/#exams" backLabel="All Exams">
      <div className="space-y-6">
        {/* Header Card */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sky-shadow">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-xs font-extrabold text-[var(--primary)]">
              {exam.alertType || "Latest Job"}
            </span>
            <span className="rounded-full bg-[var(--success-bg)] px-3 py-1 text-xs font-extrabold text-[var(--success)]">
              {exam.status} · {exam.statusHi}
            </span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
              {exam.categoryTag}
            </span>
          </div>

          <h1 className="mt-3 font-hindi text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
            {exam.examName}
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-[var(--muted)]">
            Conducting Body: <span className="text-[var(--ink)]">{exam.conductingBody}</span>
          </p>
        </div>

        {/* Important Dates + Application Fee Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow">
            <div className="bg-[var(--sky)] px-5 py-3 text-white font-extrabold text-sm flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              Important Dates
            </div>
            <table className="w-full text-xs sm:text-sm">
              <tbody className="divide-y divide-[var(--border)]">
                {datesRows.map((row) => (
                  <tr key={row.label}>
                    <td className="px-4 py-2.5 font-bold text-[var(--muted)]">
                      {row.label}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[var(--ink)] text-right">
                      {row.val}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow">
            <div className="bg-[var(--sky)] px-5 py-3 text-white font-extrabold text-sm flex items-center gap-2">
              <IndianRupee className="h-4 w-4" />
              Application Fee, Vacancy &amp; Age Limit
            </div>
            <table className="w-full text-xs sm:text-sm">
              <tbody className="divide-y divide-[var(--border)]">
                <tr>
                  <td className="px-4 py-2.5 font-bold text-[var(--muted)]">
                    General / OBC / EWS Fee
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-right">
                    {exam.feeGenObcEws || "As per notification"}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-[var(--muted)]">
                    SC / ST / Female Fee
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-right">
                    {exam.feeScStFemale || "As per notification"}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-[var(--muted)]">
                    Payment Mode
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-right">
                    {exam.paymentMode || "Debit Card / Net Banking / UPI"}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-[var(--muted)]">
                    Total Posts / Vacancies
                  </td>
                  <td className="px-4 py-2.5 font-extrabold text-[var(--primary)] text-right">
                    {exam.totalPosts || "To be notified"}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-[var(--muted)]">
                    Age Limit
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-right">
                    {exam.ageLimit || "As per official rules"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Eligibility & Documents Required */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
            <h2 className="text-sm font-extrabold flex items-center gap-2 text-[var(--primary)]">
              <Users className="h-4 w-4" />
              Eligibility &amp; Qualifications
            </h2>
            <div className="flex flex-wrap gap-2">
              {exam.qualifications.map((q) => (
                <span
                  key={q}
                  className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]"
                >
                  {q}
                </span>
              ))}
            </div>
            {exam.eligibilityNote && (
              <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                {exam.eligibilityNote}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
            <h2 className="text-sm font-extrabold flex items-center gap-2 text-[var(--primary)]">
              <FileText className="h-4 w-4" />
              Documents Required
            </h2>
            {exam.documentsRequired && exam.documentsRequired.length > 0 ? (
              <ul className="space-y-1.5 text-xs sm:text-sm">
                {exam.documentsRequired.map((doc, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)] shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--muted)]">
                Passport size photo, signature, ID proof (Aadhaar/PAN), and
                educational certificates as per official notification.
              </p>
            )}
          </div>
        </div>

        {/* Important Links */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
          <h2 className="text-sm font-extrabold text-[var(--ink)]">
            Important Links &amp; Actions
          </h2>
          {actionLinks.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {actionLinks.map((btn) => (
                <a
                  key={btn.label}
                  href={btn.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold transition-colors ${
                    btn.primary
                      ? "bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white btn-primary-tactile"
                      : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                  }`}
                >
                  <span>{btn.label}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted)]">
              Official links will be updated here as soon as the notification is released.
            </p>
          )}
        </div>
      </div>
    </InnerPageShell>
  );
}

export default function ExamDetailPage() {
  return (
    <Suspense
      fallback={
        <InnerPageShell title="Exam Alert" backHref="/#exams" backLabel="Exams">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
            Loading job alert details...
          </div>
        </InnerPageShell>
      }
    >
      <ExamDetailContent />
    </Suspense>
  );
}
