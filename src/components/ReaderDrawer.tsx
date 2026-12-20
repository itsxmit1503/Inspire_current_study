"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Clock, Lightbulb, Share2, X } from "lucide-react";
import { CurrentAffairArticle, Language } from "@/data/mockContent";

interface ReaderDrawerProps {
  article: CurrentAffairArticle | null;
  onClose: () => void;
  lang: Language;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onShareLink: (article: CurrentAffairArticle) => void;
}

export function ReaderDrawer({
  article,
  onClose,
  lang,
  isBookmarked,
  onToggleBookmark,
  onShareLink,
}: ReaderDrawerProps) {
  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [article, onClose]);

  return (
    <AnimatePresence>
      {article && (
        <div
          className="fixed inset-0 z-50 flex justify-end items-end md:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#06111B]/55"
            aria-hidden="true"
          />

          {/* Slide-Over Panel (Right on md+, Bottom sheet on mobile) */}
          <motion.div
            initial={{ opacity: 0, x: 40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 40, y: 20 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="relative z-10 w-full md:max-w-xl max-h-[88vh] md:max-h-screen flex flex-col border-t md:border-t-0 md:border-l border-[var(--hairline)] bg-[var(--surface)] shadow-2xl overscroll-contain"
          >
            {/* Sticky Drawer Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] px-5 py-3.5 bg-[var(--surface)]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="border border-[var(--hairline)] bg-[var(--soft-wash)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  {article.category}
                </span>
                <span className="text-xs text-[var(--muted)] truncate">
                  {lang === "hi" ? article.dateLabelHi : article.dateLabelEn}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(article.id)}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isBookmarked
                      ? "border-[var(--accent)] bg-[var(--soft-wash)] text-[var(--accent)]"
                      : "border-[var(--hairline)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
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
                  className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden sm:inline">Share</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close reader"
                  className="p-1.5 border border-[var(--hairline)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Scrollable Article Content */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6 overscroll-contain">
              <div>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)] tabular-nums">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{article.readingTimeMin} min read</span>
                  <span>·</span>
                  <span>{article.relevantExams.join(" · ")}</span>
                </div>

                <h2
                  id="reader-drawer-title"
                  className="mt-3 font-hindi text-xl sm:text-2xl font-bold leading-snug text-[var(--ink)]"
                >
                  {article.headlineHi}
                </h2>
                <p className="mt-2 text-sm font-medium text-[var(--muted)] leading-relaxed">
                  {article.headlineEn}
                </p>
              </div>

              <div className="border-t border-[var(--hairline)] pt-4">
                <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--ink)]">
                  {lang === "hi" ? article.summaryHi : article.summaryEn}
                </p>
              </div>

              {/* Structured Bullet Notes */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                  {lang === "hi"
                    ? "मुख्य परीक्षा बिंदु (Structured Notes)"
                    : "Structured Exam Notes"}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {(lang === "hi"
                    ? article.bulletPointsHi
                    : article.bulletPointsEn
                  ).map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 border border-[var(--hairline)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)] leading-relaxed"
                    >
                      <span className="tabular-nums text-xs font-bold text-[var(--accent)] pt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Exam Key Point Highlighted Callout Box */}
              <div className="border border-[var(--accent)] bg-[var(--soft-wash)] p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">
                  <Lightbulb className="h-4 w-4" strokeWidth={1.75} />
                  <span>Exam Key Point</span>
                </div>
                <p className="mt-2 text-sm font-medium text-[var(--ink)] leading-relaxed">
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
