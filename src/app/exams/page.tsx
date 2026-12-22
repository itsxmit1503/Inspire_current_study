"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarDays, Check, ChevronRight } from "lucide-react";
import {
  EXAM_CALENDAR,
  ExamAlertType,
  ExamCalendarEntry,
  QUALIFICATION_OPTIONS,
  QualificationLevel,
} from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";

const ALERT_TYPES: ("All" | ExamAlertType)[] = [
  "All",
  "Latest Job",
  "Admit Card",
  "Result",
  "Answer Key",
  "Syllabus",
];

function ExamsListingContent() {
  const searchParams = useSearchParams();
  const tagFromUrl = searchParams.get("tag");

  const [exams, setExams] = useState<ExamCalendarEntry[]>(EXAM_CALENDAR);
  const [selectedQuals, setSelectedQuals] = useState<QualificationLevel[]>([]);
  const [alertFilter, setAlertFilter] = useState<"All" | ExamAlertType>("All");
  const [tagCleared, setTagCleared] = useState(false);
  const tagFilter = tagCleared ? null : tagFromUrl;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as { exams?: ExamCalendarEntry[] };
        if (data.exams?.length) setExams(data.exams);
      } catch {
        // Keep static fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleQual = (qual: QualificationLevel) => {
    setSelectedQuals((prev) =>
      prev.includes(qual) ? prev.filter((q) => q !== qual) : [...prev, qual]
    );
  };

  const visibleExams = useMemo(() => {
    return exams.filter((exam) => {
      const qualOk =
        selectedQuals.length === 0 ||
        exam.qualifications.some((q) => selectedQuals.includes(q));
      const alertOk =
        alertFilter === "All" ||
        (exam.alertType || "Latest Job") === alertFilter;
      const tagOk =
        !tagFilter ||
        `${exam.categoryTag} ${exam.examName} ${exam.conductingBody}`
          .toLowerCase()
          .includes(tagFilter.toLowerCase());
      return qualOk && alertOk && tagOk;
    });
  }, [exams, selectedQuals, alertFilter, tagFilter]);

  return (
    <InnerPageShell title="Job Alerts & Exams" backHref="/" backLabel="Home">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
              <CalendarDays className="h-6 w-6 text-[var(--primary)]" />
              Job Alerts &amp; Exam Calendar
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Latest government jobs, admit cards, results, and exam dates.
            </p>
          </div>
          {(selectedQuals.length > 0 || alertFilter !== "All" || tagFilter) && (
            <button
              type="button"
              onClick={() => {
                setSelectedQuals([]);
                setAlertFilter("All");
                setTagCleared(true);
              }}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--primary)]"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Alert Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {ALERT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setAlertFilter(t)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                alertFilter === t
                  ? "bg-[var(--sky)] text-white btn-primary-tactile"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Qualification Checkboxes */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-wrap items-center gap-2 sky-shadow">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)] mr-1">
            Qualification:
          </span>
          {QUALIFICATION_OPTIONS.map((opt) => {
            const checked = selectedQuals.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleQual(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                  checked
                    ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]"
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 rounded flex items-center justify-center border ${
                    checked
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--muted)]"
                  }`}
                >
                  {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
                <span>{opt.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Exams List */}
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] sky-shadow">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[var(--sky)] text-white">
                <th className="px-4 py-3 font-bold">Exam / Job Alert</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {visibleExams.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-xs text-[var(--muted)]"
                  >
                    No exams match the selected filters.
                  </td>
                </tr>
              ) : (
                visibleExams.map((exam) => {
                  const isOpen = exam.status === "Open";
                  return (
                    <tr
                      key={exam.id}
                      className="hover:bg-[var(--surface-soft)]/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-bold text-[var(--ink)]">
                        <Link
                          href={`/exams/${exam.slug || exam.id}`}
                          className="hover:text-[var(--primary)] hover:underline block"
                        >
                          <div>{exam.examName}</div>
                          <div className="text-[11px] font-medium text-[var(--muted)]">
                            {exam.conductingBody} ·{" "}
                            {exam.qualifications.join(" · ")}
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isOpen
                              ? "bg-[var(--success-bg)] text-[var(--success)]"
                              : "bg-[var(--amber-bg)] text-[var(--amber)]"
                          }`}
                        >
                          {exam.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[var(--muted)] font-semibold whitespace-nowrap">
                        {exam.expectedDate}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/exams/${exam.slug || exam.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline"
                        >
                          Open
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </InnerPageShell>
  );
}

export default function ExamsPage() {
  return (
    <Suspense
      fallback={
        <InnerPageShell title="Job Alerts & Exams" backHref="/" backLabel="Home">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
            Loading exams...
          </div>
        </InnerPageShell>
      }
    >
      <ExamsListingContent />
    </Suspense>
  );
}
