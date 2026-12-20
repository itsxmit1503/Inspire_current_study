"use client";

import React, { useState } from "react";
import { Bell, BellRing, Calendar } from "lucide-react";
import { EXAM_CALENDAR, Language } from "@/data/mockContent";

interface ExamCalendarProps {
  lang: Language;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

export function ExamCalendar({ lang, onNotify }: ExamCalendarProps) {
  const [alertIds, setAlertIds] = useState<string[]>([]);

  const handleToggleAlert = (id: string, examName: string) => {
    const exists = alertIds.includes(id);
    if (exists) {
      setAlertIds((prev) => prev.filter((item) => item !== id));
      onNotify(`Alert removed for ${examName}.`, "info");
    } else {
      setAlertIds((prev) => [...prev, id]);
      onNotify(`Alert set for ${examName} updates.`, "success");
    }
  };

  return (
    <section
      id="exams"
      aria-labelledby="exam-calendar-heading"
      className="border-b border-[var(--hairline)] bg-[var(--surface)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              2027 Exam Tracker
            </p>
            <h2
              id="exam-calendar-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
            >
              {lang === "hi"
                ? "आगामी परीक्षा कैलेंडर"
                : "Upcoming Exam Calendar"}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
            {lang === "hi"
              ? "SSC · Railway · MPPSC · MP Police"
              : "Central & MP State Recruitment"}
          </span>
        </div>

        {/* Responsive @container Table */}
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="exam-calendar-heading"
          className="exam-table-container mt-6 overflow-x-auto"
        >
          <table className="exam-table w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--bg)] text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                <th scope="col" className="px-4 py-3">
                  Exam Name
                </th>
                <th scope="col" className="px-4 py-3">
                  Application Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Exam Window
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {EXAM_CALENDAR.map((exam) => {
                const isSet = alertIds.includes(exam.id);
                const isOpen = exam.status === "Open";

                return (
                  <tr
                    key={exam.id}
                    className="hover:bg-[var(--bg)] transition-colors"
                  >
                    <th
                      scope="row"
                      className="px-4 py-3.5 font-bold text-[var(--ink)]"
                    >
                      <div className="flex flex-col">
                        <span>{exam.examName}</span>
                        <span className="text-xs font-medium text-[var(--muted)]">
                          {exam.conductingBody}
                        </span>
                      </div>
                    </th>

                    <td data-label="Status" className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-bold ${
                          isOpen
                            ? "border-[var(--success)] bg-[var(--success-wash)] text-[var(--success)]"
                            : "border-[var(--amber)] bg-[var(--amber-wash)] text-[var(--amber)]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isOpen ? "bg-[var(--success)]" : "bg-[var(--amber)]"
                          }`}
                          aria-hidden="true"
                        />
                        {lang === "hi" ? exam.statusHi : exam.status}
                      </span>
                    </td>

                    <td
                      data-label="Exam Window"
                      className="px-4 py-3.5 font-semibold tabular-nums text-[var(--ink)]"
                    >
                      {exam.expectedDate}
                    </td>

                    <td data-label="Action" className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleAlert(exam.id, exam.examName)
                        }
                        aria-pressed={isSet}
                        className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold transition-colors ${
                          isSet
                            ? "border-[var(--accent)] bg-[var(--soft-wash)] text-[var(--accent)]"
                            : "border-[var(--hairline)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
                        }`}
                      >
                        {isSet ? (
                          <>
                            <BellRing className="h-3.5 w-3.5" strokeWidth={1.75} />
                            Alert Set
                          </>
                        ) : (
                          <>
                            <Bell className="h-3.5 w-3.5" strokeWidth={1.75} />
                            Notify Me
                          </>
                        )}
                      </button>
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
