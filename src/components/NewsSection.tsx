"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, Clock, Sparkles } from "lucide-react";
import {
  CURRENT_AFFAIRS,
  CurrentAffairArticle,
  Language,
  NEWS_CATEGORIES,
  NewsCategory,
} from "@/data/mockContent";

interface NewsSectionProps {
  lang: Language;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  onSelectArticle: (article: CurrentAffairArticle) => void;
}

export function NewsSection({
  lang,
  bookmarkedIds,
  onToggleBookmark,
  onSelectArticle,
}: NewsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<NewsCategory>("All");
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const filteredArticles = useMemo(() => {
    return CURRENT_AFFAIRS.filter((article) => {
      const catMatch =
        activeCategory === "All" || article.category === activeCategory;
      const savedMatch = !showSavedOnly || bookmarkedIds.includes(article.id);
      return catMatch && savedMatch;
    });
  }, [activeCategory, showSavedOnly, bookmarkedIds]);

  return (
    <section
      id="today"
      aria-labelledby="daily-news-heading"
      className="border-b border-[var(--hairline)] bg-[var(--bg)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
        {/* Section Header + Saved Counter */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              {lang === "hi" ? "Daily Dispatch" : "Daily Dispatch"}
            </p>
            <h2
              id="daily-news-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
            >
              {lang === "hi" ? "आज की Current Affairs" : "Today's Current Affairs"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowSavedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-bold transition-colors ${
              showSavedOnly
                ? "border-[var(--accent)] bg-[var(--soft-wash)] text-[var(--accent)]"
                : "border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]"
            }`}
            aria-pressed={showSavedOnly}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={showSavedOnly ? "currentColor" : "none"}
            />
            <span className="tabular-nums">
              {lang === "hi"
                ? `Saved: ${bookmarkedIds.length}`
                : `Saved: ${bookmarkedIds.length}`}
            </span>
          </button>
        </div>

        {/* Category Filter Tabs with Sliding layoutId Underline */}
        <div
          role="tablist"
          aria-label="Filter current affairs by category"
          className="mt-1 flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[var(--hairline)]"
        >
          {NEWS_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`relative px-3.5 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-[var(--accent)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {cat}
                {isActive && (
                  <motion.span
                    layoutId="news-category-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Editorial Grid */}
        {filteredArticles.length === 0 ? (
          <div className="mt-8 border border-[var(--hairline)] bg-[var(--surface)] p-8 text-center">
            <p className="text-sm font-semibold text-[var(--ink)]">
              {showSavedOnly
                ? lang === "hi"
                  ? "अभी कोई लेख सेव (Bookmark) नहीं किया गया है।"
                  : "No bookmarked articles yet."
                : lang === "hi"
                  ? "इस श्रेणी में कोई लेख नहीं मिला।"
                  : "No articles found in this category."}
            </p>
            {showSavedOnly && (
              <button
                type="button"
                onClick={() => setShowSavedOnly(false)}
                className="mt-3 border border-[var(--hairline)] bg-[var(--bg)] px-4 py-1.5 text-xs font-semibold text-[var(--accent)] hover:border-[var(--accent)]"
              >
                {lang === "hi" ? "सभी खबरें देखें" : "Show all articles"}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--hairline)] border border-[var(--hairline)]">
            {filteredArticles.map((article, index) => {
              const isLead = index === 0;
              const isSaved = bookmarkedIds.includes(article.id);
              const bullets =
                lang === "hi" ? article.bulletPointsHi : article.bulletPointsEn;

              return (
                <article
                  key={article.id}
                  className={`bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between transition-colors hover:bg-[var(--surface-elevated)] ${
                    isLead ? "md:col-span-2" : ""
                  }`}
                >
                  <div>
                    {/* Card Top Metadata */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="border border-[var(--hairline)] bg-[var(--soft-wash)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                          {article.category}
                        </span>
                        {isLead && (
                          <span className="inline-flex items-center gap-1 bg-[var(--amber-wash)] px-2 py-0.5 text-[11px] font-bold text-[var(--amber)]">
                            <Sparkles className="h-3 w-3" strokeWidth={1.75} />
                            Lead Story
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)] tabular-nums">
                          <Clock className="h-3 w-3" strokeWidth={1.75} />
                          {article.readingTimeMin} min
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(article.id)}
                          aria-label={
                            isSaved ? "Remove bookmark" : "Bookmark article"
                          }
                          aria-pressed={isSaved}
                          className={`p-1 border transition-colors ${
                            isSaved
                              ? "border-[var(--accent)] bg-[var(--soft-wash)] text-[var(--accent)]"
                              : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
                          }`}
                        >
                          <Bookmark
                            className="h-4 w-4"
                            strokeWidth={1.75}
                            fill={isSaved ? "currentColor" : "none"}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Headline & Summary */}
                    <button
                      type="button"
                      onClick={() => onSelectArticle(article)}
                      className="mt-3 block text-left group w-full"
                    >
                      <h3
                        className={`font-bold tracking-tight text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors leading-snug ${
                          isLead
                            ? "text-xl sm:text-2xl"
                            : "text-base sm:text-lg"
                        }`}
                      >
                        {lang === "hi" ? article.headlineHi : article.headlineEn}
                      </h3>
                      <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed line-clamp-3">
                        {lang === "hi" ? article.summaryHi : article.summaryEn}
                      </p>
                    </button>

                    {/* Lead Story Exam Takeaways Box */}
                    {isLead && (
                      <div className="mt-4 border-l-2 border-[var(--accent)] bg-[var(--bg)] px-4 py-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                          {lang === "hi"
                            ? "Exam Takeaways"
                            : "Key Exam Takeaways"}
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs sm:text-[13px] text-[var(--ink)]">
                          {bullets.slice(0, 3).map((pt, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 rounded-full bg-[var(--accent)] shrink-0" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 pt-3 border-t border-[var(--hairline)] flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--muted)]">
                      {lang === "hi" ? article.dateLabelHi : article.dateLabelEn}
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectArticle(article)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
                    >
                      {lang === "hi" ? "पूरा पढ़ें" : "Read Notes"}
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
