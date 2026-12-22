"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, ChevronRight } from "lucide-react";
import {
  CurrentAffairArticle,
  Language,
  NewsCategory,
} from "@/data/mockContent";

interface NewsSectionProps {
  lang: Language;
  articles: CurrentAffairArticle[];
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  onSelectArticle: (article: CurrentAffairArticle) => void;
}

const FILTER_TABS: NewsCategory[] = [
  "All",
  "National",
  "Economy",
  "Sports",
  "International",
  "Science",
  "MP Special",
];

export function NewsSection({
  lang,
  articles,
  bookmarkedIds,
  onToggleBookmark,
  onSelectArticle,
}: NewsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<NewsCategory>("All");
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const catMatch =
        activeCategory === "All" || article.category === activeCategory;
      const savedMatch = !showSavedOnly || bookmarkedIds.includes(article.id);
      return catMatch && savedMatch;
    });
  }, [articles, activeCategory, showSavedOnly, bookmarkedIds]);

  return (
    <section id="today" aria-labelledby="daily-ca-heading" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Heading + Saved Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="daily-ca-heading"
            className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
          >
            {lang === "hi" ? "आज की Current Affairs" : "Today's Current Affairs"}
          </h2>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 28 }}
            onClick={() => setShowSavedOnly((prev) => !prev)}
            aria-pressed={showSavedOnly}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              showSavedOnly
                ? "border-[var(--primary)] bg-[var(--primary)] text-white btn-primary-tactile"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sky)]"
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={showSavedOnly ? "currentColor" : "none"}
            />
            <span className="tabular-nums">Saved ({bookmarkedIds.length})</span>
          </motion.button>
        </div>

        {/* Clean Sky-Blue / White Pill Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter current affairs by category"
          className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {FILTER_TABS.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <motion.button
                key={cat}
                role="tab"
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 450, damping: 28 }}
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`relative rounded-full px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-white"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sky)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeCatPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--sky)] btn-primary-tactile"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Uniform 3-Column Grid with Smooth AnimatePresence popLayout */}
        {filteredArticles.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow">
            <p className="text-sm font-semibold text-[var(--ink)]">
              {showSavedOnly
                ? "अभी कोई लेख सेव (Bookmark) नहीं किया गया है।"
                : "इस श्रेणी में कोई लेख उपलब्ध नहीं है।"}
            </p>
            {showSavedOnly && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setShowSavedOnly(false)}
                className="mt-3 rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white btn-primary-tactile"
              >
                सभी खबरें देखें
              </motion.button>
            )}
          </div>
        ) : (
          <motion.div
            layout
            className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {filteredArticles.map((article) => {
                const isSaved = bookmarkedIds.includes(article.id);
                return (
                  <motion.article
                    key={article.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -3 }}
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden p-5 sky-shadow sky-shadow-hover hover:border-[var(--sky)] transition-colors flex flex-col justify-between"
                  >
                    <div>
                      {article.imageUrl && (
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article)}
                          className="-mx-5 -mt-5 mb-4 block w-[calc(100%+2.5rem)] aspect-video overflow-hidden bg-[var(--surface-soft)] border-b border-[var(--border)]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={article.imageUrl}
                            alt={article.headlineEn}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>
                      )}
                      {/* Category Pill on Left + Date on Right */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]">
                          {article.category}
                        </span>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[var(--muted)]">
                            {lang === "hi"
                              ? article.dateLabelHi
                              : article.dateLabelEn}
                          </span>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.84 }}
                            animate={isSaved ? { scale: [1, 1.2, 1] } : undefined}
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 22,
                            }}
                            onClick={() => onToggleBookmark(article.id)}
                            aria-label={
                              isSaved ? "Remove bookmark" : "Save article"
                            }
                            aria-pressed={isSaved}
                            className={`p-1.5 rounded-full transition-colors ${
                              isSaved
                                ? "text-[var(--primary)] bg-[var(--surface-soft)]"
                                : "text-[var(--muted)] hover:text-[var(--primary)]"
                            }`}
                          >
                            <Bookmark
                              className="h-4 w-4"
                              strokeWidth={1.75}
                              fill={isSaved ? "currentColor" : "none"}
                            />
                          </motion.button>
                        </div>
                      </div>

                      {/* Hindi Headline & Short Summary */}
                      <button
                        type="button"
                        onClick={() => onSelectArticle(article)}
                        className="mt-3.5 block text-left w-full"
                      >
                        <h3 className="font-hindi text-base sm:text-lg font-bold text-[var(--ink)] group-hover:text-[var(--primary)] transition-colors leading-snug">
                          {lang === "hi"
                            ? article.headlineHi
                            : article.headlineEn}
                        </h3>
                        <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed line-clamp-3">
                          {lang === "hi" ? article.summaryHi : article.summaryEn}
                        </p>
                      </button>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--muted)] tabular-nums truncate">
                        {article.readingTimeMin} min read
                        {article.source ? ` · ${article.source}` : ""}
                      </span>
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/current-affairs/${article.slug || article.id}`}
                          className="text-xs font-bold text-[var(--muted)] hover:text-[var(--primary)] hover:underline"
                        >
                          {lang === "hi" ? "फुल पेज" : "Full Page"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline"
                        >
                          <span>{lang === "hi" ? "पूरा पढ़ें" : "Read Notes"}</span>
                          <ChevronRight
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            strokeWidth={2}
                          />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
