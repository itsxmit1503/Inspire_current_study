"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  CURRENT_AFFAIRS,
  CurrentAffairArticle,
  EBOOKS,
  Language,
  MONTHLY_PDFS,
} from "@/data/mockContent";

interface HeroProps {
  lang: Language;
  onSelectArticle: (article: CurrentAffairArticle) => void;
}

export function Hero({ lang, onSelectArticle }: HeroProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const topBriefings = useMemo(
    () =>
      CURRENT_AFFAIRS.filter((a) => a.isTopBriefing).sort(
        (a, b) => (a.briefingOrder ?? 99) - (b.briefingOrder ?? 99)
      ),
    []
  );

  const normalized = searchQuery.trim().toLowerCase();

  const articleResults = useMemo(() => {
    if (!normalized) return [];
    return CURRENT_AFFAIRS.filter(
      (a) =>
        a.headlineHi.toLowerCase().includes(normalized) ||
        a.headlineEn.toLowerCase().includes(normalized) ||
        a.category.toLowerCase().includes(normalized) ||
        a.relevantExams.some((ex) => ex.toLowerCase().includes(normalized))
    ).slice(0, 4);
  }, [normalized]);

  const resourceResults = useMemo(() => {
    if (!normalized) return [];
    const pdfs = MONTHLY_PDFS.map((p) => ({
      id: p.id,
      label: `${p.monthEn} ${p.year} PDF (${p.issueNumber})`,
      sub: `${p.pages} Pages · ${p.fileSize}`,
      href: "#monthly",
    }));
    const books = EBOOKS.map((b) => ({
      id: b.id,
      label: `${b.subjectTag} — ${b.titleEn}`,
      sub: `${b.pages} Pages · Free PDF`,
      href: "#ebooks",
    }));
    return [...pdfs, ...books]
      .filter(
        (r) =>
          r.label.toLowerCase().includes(normalized) ||
          r.sub.toLowerCase().includes(normalized)
      )
      .slice(0, 3);
  }, [normalized]);

  const showDropdown = dropdownOpen && normalized.length > 0;

  return (
    <section
      aria-label="Daily Editorial Hero"
      className="border-b border-[var(--hairline)] bg-[var(--surface)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column (60% -> 7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col"
          >
            {/* Date Stamp */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold tracking-wide text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                  aria-hidden="true"
                />
                रविवार, 20 दिसंबर 2026
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-editorial italic text-base text-[var(--accent)]">
                Daily Edition
              </span>
              <span className="hidden sm:inline text-[var(--muted)]">
                · MPPSC · SSC CGL · Railway · MP Police
              </span>
            </div>

            {/* Editorial Headline */}
            <h1 className="mt-4 font-hindi text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink)] leading-[1.15]">
              रोज़ पढ़ो, आगे बढ़ो
            </h1>

            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--muted)]">
              {lang === "hi"
                ? "सरकारी परीक्षाओं (SSC, Railway, MPPSC, MP Police) के लिए रोज़ की करेंट अफेयर्स, PDFs, वीडियो और क्विज़ — एक भरोसेमंद जगह।"
                : "Daily exam-focused current affairs, monthly PDF compilations, free e-books, video classes, and practice quizzes for SSC, Railway, MPPSC & MP Police."}
            </p>

            {/* Command-Style Instant Search Bar */}
            <div ref={searchWrapRef} className="relative mt-6 max-w-xl">
              <label htmlFor="hero-instant-search" className="sr-only">
                Search current affairs, PDF, or exam
              </label>
              <div className="flex items-center border border-[var(--hairline)] bg-[var(--bg)] focus-within:border-[var(--accent)] transition-colors">
                <Search
                  className="ml-3.5 h-4 w-4 shrink-0 text-[var(--muted)]"
                  strokeWidth={1.75}
                />
                <input
                  id="hero-instant-search"
                  type="search"
                  value={searchQuery}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setDropdownOpen(false);
                  }}
                  placeholder={
                    lang === "hi"
                      ? "Current affairs, PDF, या exam खोजें..."
                      : "Search current affairs, PDFs, or exams..."
                  }
                  className="w-full bg-transparent px-3 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDropdownOpen(false);
                    }}
                    aria-label="Clear search"
                    className="mr-2 p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              {/* Instant Filterable Dropdown */}
              {showDropdown && (
                <div
                  role="region"
                  aria-label="Search suggestions"
                  className="absolute left-0 right-0 top-full z-30 mt-1 border border-[var(--hairline)] bg-[var(--surface-elevated)] shadow-xl divide-y divide-[var(--hairline)] max-h-80 overflow-y-auto"
                >
                  {articleResults.length === 0 && resourceResults.length === 0 ? (
                    <div className="p-4 text-xs text-[var(--muted)]">
                      {lang === "hi"
                        ? `"${searchQuery}" के लिए कोई परिणाम नहीं मिला।`
                        : `No results found for "${searchQuery}".`}
                    </div>
                  ) : (
                    <>
                      {articleResults.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                            Articles
                          </div>
                          {articleResults.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                onSelectArticle(item);
                                setDropdownOpen(false);
                              }}
                              className="w-full flex items-start justify-between gap-2 px-2 py-2 text-left hover:bg-[var(--soft-wash)] transition-colors"
                            >
                              <div className="flex items-start gap-2 min-w-0">
                                <BookOpen
                                  className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--accent)]"
                                  strokeWidth={1.75}
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[var(--ink)] truncate">
                                    {lang === "hi"
                                      ? item.headlineHi
                                      : item.headlineEn}
                                  </p>
                                  <p className="text-[11px] text-[var(--muted)]">
                                    {item.category} · {item.readingTimeMin} min
                                  </p>
                                </div>
                              </div>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]"
                                strokeWidth={1.75}
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {resourceResults.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                            Resources
                          </div>
                          {resourceResults.map((res) => (
                            <a
                              key={res.id}
                              href={res.href}
                              onClick={() => setDropdownOpen(false)}
                              className="w-full flex items-center justify-between gap-2 px-2 py-2 hover:bg-[var(--soft-wash)] transition-colors"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <FileText
                                  className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                                  strokeWidth={1.75}
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[var(--ink)] truncate">
                                    {res.label}
                                  </p>
                                  <p className="text-[11px] text-[var(--muted)]">
                                    {res.sub}
                                  </p>
                                </div>
                              </div>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]"
                                strokeWidth={1.75}
                              />
                            </a>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Two Crisp Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#quiz"
                className="inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
              >
                <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                {lang === "hi" ? "Start Daily Quiz" : "Start Daily Quiz"}
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </a>

              <a
                href="#monthly"
                className="inline-flex items-center gap-2 border border-[var(--hairline)] bg-[var(--bg)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                <FileText className="h-4 w-4" strokeWidth={1.75} />
                {lang === "hi" ? "Latest Monthly PDF" : "Latest Monthly PDF"}
              </a>
            </div>
          </motion.div>

          {/* Right Column (40% -> 5 cols): Today's Top 3 Briefings */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-5 border border-[var(--hairline)] bg-[var(--bg)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-3 bg-[var(--surface)]">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
                  आज की 3 मुख्य खबरें
                </h2>
                <p className="font-editorial italic text-sm text-[var(--muted)] leading-none mt-0.5">
                  Today&apos;s Top 3 Briefings
                </p>
              </div>
              <span className="border border-[var(--hairline)] bg-[var(--soft-wash)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)] tabular-nums">
                20 DEC
              </span>
            </div>

            <div className="divide-y divide-[var(--hairline)]">
              {topBriefings.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectArticle(item)}
                  className="w-full text-left px-4 py-3.5 hover:bg-[var(--surface)] transition-colors group flex items-start gap-3.5"
                >
                  <span className="tabular-nums text-lg font-extrabold text-[var(--accent)] leading-none pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                        {item.category}
                      </span>
                      <span className="text-[11px] font-medium tabular-nums text-[var(--muted)]">
                        {item.readingTimeMin} min
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                      {lang === "hi" ? item.headlineHi : item.headlineEn}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent)] mt-1 transition-colors"
                    strokeWidth={1.75}
                  />
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
