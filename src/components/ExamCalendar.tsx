"use client";

import React from "react";
import { EXAM_CALENDAR } from "@/data/mockContent";

export function ExamCalendar() {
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
          आगामी परीक्षा कैलेंडर (Exam Calendar)
        </h2>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] sky-shadow">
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
              {EXAM_CALENDAR.map((exam) => {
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
                      {exam.examName}
                    </th>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${
                          isOpen
                            ? "bg-[var(--success-bg)] text-[var(--success)]"
                            : "bg-[var(--amber-bg)] text-[var(--amber)]"
                        }`}
                      >
                        {exam.status}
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
