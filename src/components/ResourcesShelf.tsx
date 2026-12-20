"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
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
  EbookItem,
  Language,
  MONTHLY_PDFS,
  MonthlyPdfIssue,
} from "@/data/mockContent";

interface ResourcesShelfProps {
  lang: Language;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

const EBOOK_ICON_MAP = {
  globe: Globe,
  landmark: Landmark,
  "map-pin": MapPin,
  calculator: Calculator,
};

const EBOOK_ACCENT_STYLES: Record<EbookItem["accentTone"], string> = {
  sky: "border-t-[var(--accent)]",
  indigo: "border-t-[#4F46E5]",
  amber: "border-t-[var(--amber)]",
  emerald: "border-t-[var(--success)]",
};

export function ResourcesShelf({ lang, onNotify }: ResourcesShelfProps) {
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

  const handleDownloadPdf = (label: string) => {
    onNotify(
      `Preview mode: Real PDF downloads (${label}) will connect to admin uploads.`,
      "info"
    );
  };

  return (
    <>
      {/* 4. Monthly PDF Compilations (#monthly) */}
      <section
        id="monthly"
        aria-labelledby="monthly-pdfs-heading"
        className="border-b border-[var(--hairline)] bg-[var(--surface)]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Monthly Compilations
              </p>
              <h2
                id="monthly-pdfs-heading"
                className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
              >
                {lang === "hi"
                  ? "मासिक Current Affairs PDF"
                  : "Monthly Current Affairs PDFs"}
              </h2>
            </div>
            <p className="text-xs font-medium text-[var(--muted)]">
              {lang === "hi"
                ? "SSC · Railway · MPPSC के लिए संकलित अंक"
                : "Curated bilingual digests for rapid monthly revision"}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {MONTHLY_PDFS.map((issue) => (
              <article
                key={issue.id}
                className="border border-[var(--hairline)] bg-[var(--bg)] flex flex-col justify-between"
              >
                {/* Editorial Journal Cover Layout */}
                <div className="p-5 sm:p-6 border-b border-[var(--hairline)] bg-[var(--surface)] relative overflow-hidden">
                  {/* Top Masthead Rule */}
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[var(--muted)] border-b border-[var(--hairline)] pb-2">
                    <span>Inspire Digest</span>
                    <span className="tabular-nums text-[var(--accent)]">
                      {issue.issueNumber}
                    </span>
                  </div>

                  {/* Cover Title & Year Badge */}
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-editorial italic text-2xl sm:text-3xl text-[var(--ink)] leading-none">
                        {issue.monthEn}
                      </p>
                      <p className="mt-1 font-hindi text-sm font-semibold text-[var(--muted)]">
                        {issue.monthHi} {issue.year}
                      </p>
                    </div>
                    <span className="border border-[var(--hairline)] bg-[var(--soft-wash)] px-2 py-1 text-xs font-extrabold tabular-nums text-[var(--accent)]">
                      {issue.year}
                    </span>
                  </div>

                  {/* Metadata Line */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                    <span className="border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 text-[var(--ink)]">
                      {issue.languageTag}
                    </span>
                    <span>·</span>
                    <span>{issue.pages} Pages</span>
                    <span>·</span>
                    <span>{issue.fileSize}</span>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="p-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewIssue(issue)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Preview Topics
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadPdf(`${issue.monthEn} ${issue.year}`)
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[var(--accent)] px-3 py-2 text-xs font-bold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Download PDF
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. E-Books & Revision Notes (#ebooks) */}
      <section
        id="ebooks"
        aria-labelledby="ebooks-heading"
        className="border-b border-[var(--hairline)] bg-[var(--bg)]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Free Study Material
              </p>
              <h2
                id="ebooks-heading"
                className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
              >
                {lang === "hi"
                  ? "E-Books & Revision Notes"
                  : "Free E-Books & Revision Notes"}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
              {lang === "hi" ? "4 विषयवार हैंडबुक" : "4 Subject Handbooks"}
            </span>
          </div>

          {/* Horizontal Scroll Snap on Mobile, 4-Column Grid on Desktop */}
          <div className="mt-6 flex lg:grid lg:grid-cols-4 gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 lg:pb-0">
            {EBOOKS.map((book) => {
              const IconComp = EBOOK_ICON_MAP[book.iconKey];
              return (
                <article
                  key={book.id}
                  className={`min-w-[245px] sm:min-w-[260px] lg:min-w-0 snap-start border border-[var(--hairline)] border-t-[3px] ${EBOOK_ACCENT_STYLES[book.accentTone]} bg-[var(--surface)] p-5 flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                        {book.subjectTag}
                      </span>
                      <IconComp
                        className="h-4 w-4 text-[var(--accent)]"
                        strokeWidth={1.75}
                      />
                    </div>

                    <h3 className="mt-4 text-base font-extrabold text-[var(--ink)] leading-snug">
                      {lang === "hi" ? book.titleHi : book.titleEn}
                    </h3>
                    <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                      {book.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[var(--hairline)] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tabular-nums text-[var(--muted)]">
                      {book.formatLabel} · {book.pages} Pages
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(book.titleEn)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Download
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preview Topics Native Modal Dialog */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="pdf-preview-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md border border-[var(--hairline)] p-0 shadow-2xl"
      >
        {previewIssue && (
          <div>
            <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileText
                  className="h-4 w-4 text-[var(--accent)]"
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
                className="p-1 text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                {lang === "hi" ? "शामिल मुख्य विषय" : "Included Chapters & Topics"}
              </p>
              <ul className="space-y-2">
                {(lang === "hi"
                  ? previewIssue.topicsHi
                  : previewIssue.topics
                ).map((topic, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink)]"
                  >
                    <span className="tabular-nums text-xs font-bold text-[var(--accent)] pt-0.5">
                      0{idx + 1}
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex items-center justify-between border-t border-[var(--hairline)] text-xs text-[var(--muted)] tabular-nums">
                <span>
                  {previewIssue.pages} Pages · {previewIssue.fileSize}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadPdf(
                      `${previewIssue.monthEn} ${previewIssue.year}`
                    );
                    setPreviewIssue(null);
                  }}
                  className="inline-flex items-center gap-1.5 bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)]"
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
