"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Clock, Lightbulb, Share2, X } from "lucide-react";
import { CurrentAffairArticle, Language } from "@/data/mockContent";

interface ReaderDrawerProps {
  lang: Language;
  article: CurrentAffairArticle | null;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onShareLink: (article: CurrentAffairArticle) => void;
}

export function ReaderDrawer({
  lang,
  article,
  onClose,
  isBookmarked,
  onToggleBookmark,
  onShareLink,
}: ReaderDrawerProps) {
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [article, onClose]);

  const handleScroll = () => {
    const el = scrollBodyRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  };

  return (
    <AnimatePresence>
      {article && (
        <div
          className="fixed inset-0 z-50 flex justify-end items-end md:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F2940]/45"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, x: 40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 40, y: 20 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="relative z-10 w-full md:max-w-xl max-h-[88vh] md:max-h-screen flex flex-col rounded-t-2xl md:rounded-none border-t md:border-t-0 md:border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl overscroll-contain overflow-hidden"
          >
            {/* Thin Reading Progress Bar at Top */}
            <div className="h-1 w-full bg-[var(--surface-soft)] shrink-0">
              <div
                className="h-full bg-[var(--primary)] transition-[width] duration-150 ease-out"
                style={{ width: `${readProgress}%` }}
              />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="rounded-full bg-[var(--surface-soft)] px-3 py-0.5 text-xs font-bold text-[var(--primary)]">
                  {article.category}
                </span>
                <span className="text-xs text-[var(--muted)] truncate">
                  {article.dateLabelHi}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(article.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isBookmarked
                      ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                  }`}
                  aria-pressed={isBookmarked}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                    fill={isBookmarked ? "currentColor" : "none"}
                  />
                  <span className="hidden sm:inline">
                    {isBookmarked ? "Saved" : "Save"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onShareLink(article)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden sm:inline">Copy Link</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close reader"
                  className="p-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              ref={scrollBodyRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-5 overscroll-contain"
            >
              {article.imageUrl && (
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={article.imageUrl}
                    alt={article.headlineEn}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)] tabular-nums">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{article.readingTimeMin} min read</span>
                  <span>·</span>
                  <span>{article.relevantExams.join(" · ")}</span>
                  {article.source && (
                    <>
                      <span>·</span>
                      <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                        Source: {article.source}
                      </span>
                    </>
                  )}
                </div>

                <h2
                  id="reader-drawer-title"
                  className="mt-3 font-hindi text-xl sm:text-2xl font-bold leading-snug text-[var(--ink)]"
                >
                  {article.headlineHi}
                </h2>
                <p className="mt-1.5 text-sm font-medium text-[var(--muted)] leading-relaxed">
                  {article.headlineEn}
                </p>
              </div>

              <p className="font-hindi text-sm sm:text-[15px] leading-[1.75] text-[var(--ink)] border-t border-[var(--border)] pt-4">
                {lang === "hi" ? article.summaryHi : article.summaryEn}
              </p>

              {/* Structured Points */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                  {lang === "hi"
                    ? "मुख्य परीक्षा बिंदु (Key Points)"
                    : "Key Exam Points"}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {(lang === "hi"
                    ? article.bulletPointsHi
                    : article.bulletPointsEn
                  ).map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 font-hindi text-sm text-[var(--ink)] leading-[1.75]"
                    >
                      <span className="tabular-nums text-xs font-bold text-[var(--primary)] pt-1 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Soft Sky-Tinted Exam Key Point Callout Box */}
              <div className="rounded-xl border border-[var(--border)] border-l-[3px] border-l-[#0B7FC7] bg-[var(--surface-soft)] p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B7FC7] dark:text-[#38B6F2]">
                  <Lightbulb className="h-4 w-4" strokeWidth={1.75} />
                  <span>Exam Key Point</span>
                </div>
                <p className="mt-2 font-hindi text-sm font-medium text-[var(--ink)] leading-[1.75]">
                  {lang === "hi"
                    ? article.examKeyPointHi
                    : article.examKeyPointEn}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
