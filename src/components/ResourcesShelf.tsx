"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Download,
  Eye,
  FileText,
  Globe,
  Landmark,
  MapPin,
  X,
} from "lucide-react";
import {
  EBOOKS,
  MONTHLY_PDFS,
  MonthlyPdfIssue,
} from "@/data/mockContent";

interface ResourcesShelfProps {
  onNotify: (message: string, tone?: "info" | "success") => void;
}

const EBOOK_ICON_MAP = {
  globe: Globe,
  landmark: Landmark,
  "map-pin": MapPin,
  calculator: Calculator,
};

export function ResourcesShelf({ onNotify }: ResourcesShelfProps) {
  const [previewIssue, setPreviewIssue] = useState<MonthlyPdfIssue | null>(
    null
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (previewIssue) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [previewIssue]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setPreviewIssue(null);
    dialog.addEventListener("close", onClose);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleDownload = (label: string) => {
    onNotify(
      `Preview mode: "${label}" PDF download will connect to live uploads.`,
      "info"
    );
  };

  return (
    <>
      {/* Monthly Current Affairs PDF (3-Column Grid) */}
      <section
        id="monthly"
        aria-labelledby="monthly-heading"
        className="py-12 sm:py-16 bg-[var(--surface-soft)]/55 border-y border-[var(--border)]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2
            id="monthly-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
          >
            Monthly Current Affairs PDF
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {MONTHLY_PDFS.map((issue) => (
              <motion.article
                key={issue.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                {/* Crisp Sky-Blue Typographic Cover Header */}
                <div className="bg-gradient-to-br from-[#38B6F2] to-[#74CAF7] p-5 text-white">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/90">
                    <span>{issue.issueNumber}</span>
                    <span>{issue.languageTag}</span>
                  </div>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight">
                    {issue.monthEn} {issue.year}
                  </h3>
                  <p className="mt-0.5 font-hindi text-sm font-semibold text-white/95">
                    {issue.monthHi} {issue.year} — मासिक संकलन
                  </p>
                </div>

                {/* Metadata + Actions */}
                <div className="p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--muted)] tabular-nums">
                    <span>{issue.pages} Pages</span>
                    <span>{issue.fileSize} · Free PDF</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewIssue(issue)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Topics
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDownload(`${issue.monthEn} ${issue.year}`)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3 py-2 text-xs font-bold text-white transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Download PDF
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* E-Books और Notes (4-Column Grid) */}
      <section id="ebooks" aria-labelledby="ebooks-heading" className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2
            id="ebooks-heading"
            className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
          >
            E-Books और Notes
          </h2>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EBOOKS.map((book) => {
              const IconComp = EBOOK_ICON_MAP[book.iconKey];
              return (
                <motion.article
                  key={book.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  {/* Sky-Blue Typographic Cover Header */}
                  <div className="bg-[var(--surface-soft)] border-b border-[var(--border)] px-5 py-4 flex items-center justify-between">
                    <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-3 py-1 text-xs font-extrabold text-[var(--primary)]">
                      {book.subjectTag}
                    </span>
                    <div className="h-9 w-9 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--primary)]">
                      <IconComp className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-[var(--ink)] leading-snug">
                        {book.titleEn}
                      </h3>
                      <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                        {book.subtitle}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--muted)] tabular-nums">
                        {book.pages} Pages
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownload(book.titleEn)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3.5 py-1.5 text-xs font-bold text-white transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Download PDF
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preview Topics Modal */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="pdf-preview-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[var(--border)] p-0 shadow-2xl"
      >
        {previewIssue && (
          <div>
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileText
                  className="h-4 w-4 text-[var(--primary)]"
                  strokeWidth={1.75}
                />
                <h3
                  id="pdf-preview-title"
                  className="text-sm font-extrabold text-[var(--ink)]"
                >
                  {previewIssue.monthEn} {previewIssue.year} ·{" "}
                  {previewIssue.issueNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewIssue(null)}
                aria-label="Close preview"
                className="p-1 rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                शामिल मुख्य विषय (Included Topics)
              </p>
              <ul className="space-y-2">
                {previewIssue.topicsHi.map((topic, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink)]"
                  >
                    <span className="tabular-nums text-xs font-bold text-[var(--primary)] pt-0.5">
                      0{idx + 1}
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 flex items-center justify-between border-t border-[var(--border)] text-xs text-[var(--muted)] tabular-nums">
                <span>
                  {previewIssue.pages} Pages · {previewIssue.fileSize}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    handleDownload(
                      `${previewIssue.monthEn} ${previewIssue.year}`
                    );
                    setPreviewIssue(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
