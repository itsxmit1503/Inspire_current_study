"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import {
  ExamCalendarEntry,
  Language,
  QUALIFICATION_OPTIONS,
  QualificationLevel,
} from "@/data/mockContent";

interface ExamCalendarProps {
  lang: Language;
  exams: ExamCalendarEntry[];
}

export function ExamCalendar({ lang, exams }: ExamCalendarProps) {
  const [selectedQuals, setSelectedQuals] = useState<QualificationLevel[]>([]);
  const [appliedQuals, setAppliedQuals] = useState<QualificationLevel[]>([]);
  const [activeCategoryTag, setActiveCategoryTag] = useState<string | null>(
    null
  );

  useEffect(() => {
    const onFilterExam = (e: Event) => {
      const custom = e as CustomEvent<string | null>;
      setActiveCategoryTag(custom.detail || null);
    };
    window.addEventListener("ics-filter-exam", onFilterExam);
    return () => window.removeEventListener("ics-filter-exam", onFilterExam);
  }, []);

  const toggleQual = (qual: QualificationLevel) => {
    setSelectedQuals((prev) =>
      prev.includes(qual) ? prev.filter((q) => q !== qual) : [...prev, qual]
    );
  };

  const handleApplyFilter = () => {
    setAppliedQuals(selectedQuals);
  };

  const handleReset = () => {
    setSelectedQuals([]);
    setAppliedQuals([]);
    setActiveCategoryTag(null);
  };

  const visibleExams = useMemo(() => {
    return exams.filter((exam) => {
      const qualOk =
        appliedQuals.length === 0 ||
        exam.qualifications.some((q) => appliedQuals.includes(q));
      const tagOk =
        !activeCategoryTag ||
        `${exam.categoryTag} ${exam.examName} ${exam.conductingBody}`
          .toLowerCase()
          .includes(activeCategoryTag.toLowerCase());
      return qualOk && tagOk;
    });
  }, [exams, appliedQuals, activeCategoryTag]);

  return (
    <section
      id="exams"
      aria-labelledby="exam-calendar-heading"
      className="py-12 sm:py-16 bg-[var(--surface-soft)]/55 border-y border-[var(--border)]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <h2
          id="exam-calendar-heading"
          className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)] text-center"
        >
          {lang === "hi"
            ? "आगामी परीक्षा कैलेंडर (Exam Calendar)"
            : "Upcoming Exam Calendar"}
        </h2>

        {/* Compact Qualification Quick-Filter Widget */}
        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sky-shadow">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)] shrink-0">
                {lang === "hi"
                  ? "अपनी योग्यता चुनें:"
                  : "Select Qualification:"}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {QUALIFICATION_OPTIONS.map((opt) => {
                  const checked = selectedQuals.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleQual(opt.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                        checked
                          ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                      }`}
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded flex items-center justify-center border ${
                          checked
                            ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                            : "border-[var(--muted)] bg-transparent"
                        }`}
                      >
                        {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </span>
                      <span>{lang === "hi" ? opt.labelHi : opt.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {(appliedQuals.length > 0 || activeCategoryTag) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  {lang === "hi" ? "सभी" : "Reset"}
                </button>
              )}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleApplyFilter}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-1.5 text-xs font-bold text-white btn-primary-tactile transition-colors"
              >
                <span>{lang === "hi" ? "आगे देखें" : "Show Exams"}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Clean White Table with Solid #38B6F2 Header */}
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] sky-shadow">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[var(--sky)] text-white">
                <th scope="col" className="px-5 py-3.5 font-bold">
                  Exam
                </th>
                <th scope="col" className="px-5 py-3.5 font-bold">
                  Form
                </th>
                <th scope="col" className="px-5 py-3.5 font-bold">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {visibleExams.map((exam) => {
                const isOpen = exam.status === "Open";
                return (
                  <tr
                    key={exam.id}
                    className="hover:bg-[var(--surface-soft)]/60 transition-colors"
                  >
                    <th
                      scope="row"
                      className="px-5 py-3.5 font-bold text-[var(--ink)]"
                    >
                      <Link
                        href={`/exams/${exam.slug || exam.id}`}
                        className="hover:text-[var(--primary)] hover:underline block"
                      >
                        <div>{exam.examName}</div>
                        <div className="text-[11px] font-medium text-[var(--muted)]">
                          {exam.qualifications.join(" · ")}
                        </div>
                      </Link>
                    </th>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${
                          isOpen
                            ? "bg-[var(--success-bg)] text-[var(--success)]"
                            : "bg-[var(--amber-bg)] text-[var(--amber)]"
                        }`}
                      >
                        {lang === "hi" ? exam.statusHi : exam.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[var(--muted)] tabular-nums">
                      {exam.expectedDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
