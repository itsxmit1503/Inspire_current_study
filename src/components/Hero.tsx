"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileText,
  Newspaper,
  PlayCircle,
  Search,
  X,
} from "lucide-react";
import {
  CurrentAffairArticle,
  EbookItem,
  Language,
  MonthlyPdfIssue,
} from "@/data/mockContent";

interface HeroProps {
  lang: Language;
  articles: CurrentAffairArticle[];
  monthlyPdfs: MonthlyPdfIssue[];
  ebooks: EbookItem[];
  onSelectArticle: (article: CurrentAffairArticle) => void;
}

const QUICK_TILES = [
  {
    href: "#today",
    label: "Daily CA",
    sub: "आज की खबरें",
    icon: Newspaper,
  },
  {
    href: "#ebooks",
    label: "E-Books",
    sub: "फ्री नोट्स",
    icon: BookOpen,
  },
  {
    href: "#videos",
    label: "Videos",
    sub: "क्लासेस",
    icon: PlayCircle,
  },
  {
    href: "#quiz",
    label: "Quiz",
    sub: "दैनिक MCQ",
    icon: CheckCircle2,
  },
  {
    href: "#exams",
    label: "Exams",
    sub: "कैलेंडर",
    icon: CalendarDays,
  },
];

export function Hero({
  lang,
  articles,
  monthlyPdfs,
  ebooks,
  onSelectArticle,
}: HeroProps) {
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);

  const normalized = query.trim().toLowerCase();

  const matchingArticles = useMemo(() => {
    if (!normalized) return [];
    return articles.filter(
      (a) =>
        a.headlineHi.toLowerCase().includes(normalized) ||
        a.headlineEn.toLowerCase().includes(normalized) ||
        a.category.toLowerCase().includes(normalized) ||
        a.relevantExams.some((ex) => ex.toLowerCase().includes(normalized))
    ).slice(0, 4);
  }, [articles, normalized]);

  const matchingResources = useMemo(() => {
    if (!normalized) return [];
    const pdfs = monthlyPdfs.map((p) => ({
      id: p.id,
      title: `${p.monthEn} ${p.year} Monthly PDF`,
      href: "#monthly",
    }));
    const books = ebooks.map((b) => ({
      id: b.id,
      title: `${b.subjectTag} — ${b.titleEn}`,
      href: "#ebooks",
    }));
    return [...pdfs, ...books]
      .filter((r) => r.title.toLowerCase().includes(normalized))
      .slice(0, 3);
  }, [monthlyPdfs, ebooks, normalized]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (normalized) {
      setShowResults(true);
    } else {
      document.getElementById("today")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="relative">
      {/* Atmospheric Sky-Blue Gradient Hero */}
      <section
        aria-label="Hero"
        className="relative hero-sky-gradient text-white pt-12 pb-24 sm:pt-16 sm:pb-28 px-4 sm:px-6 overflow-hidden"
      >
        {/* Faint Notebook Dot Paper Pattern */}
        <div
          className="pointer-events-none absolute inset-0 hero-notebook-dots"
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-3xl text-center"
        >
          <h1 className="font-hindi text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {lang === "hi" ? "रोज़ पढ़ो, आगे बढ़ो" : "Read Daily, Move Ahead"}
          </h1>
          <p className="mt-3 sm:mt-4 font-hindi text-sm sm:text-lg text-white/95 font-medium max-w-2xl mx-auto leading-relaxed">
            {lang === "hi"
              ? "सरकारी परीक्षाओं के लिए रोज़ की करेंट अफेयर्स, ई-बुक्स, वीडियो और क्विज़ - एक ही जगह।"
              : "Daily current affairs, e-books, video classes, and practice quizzes for government exams — all in one place."}
          </p>

          {/* Clean White Rounded-Full Search Bar */}
          <div className="relative mt-7 sm:mt-8 mx-auto max-w-xl">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center rounded-full bg-white dark:bg-[#141922] p-1.5 shadow-[0_12px_32px_-8px_rgba(11,127,199,0.35)] dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.5)] border border-white/80 dark:border-[#232b38]"
            >
              <label htmlFor="hero-search-input" className="sr-only">
                Search current affairs, e-books, or exams
              </label>
              <Search
                className="ml-3.5 h-4 w-4 shrink-0 text-[#527089] dark:text-[#94a3b8]"
                strokeWidth={1.75}
              />
              <input
                id="hero-search-input"
                type="search"
                value={query}
                onFocus={() => {
                  if (normalized) setShowResults(true);
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowResults(true);
                }}
                placeholder={
                  lang === "hi"
                    ? "Current affairs, PDF, या exam खोजें..."
                    : "Search current affairs, PDFs, or exams..."
                }
                className="w-full bg-transparent px-3 py-2 text-sm text-[#0F2940] dark:text-[#f1f5f9] placeholder:text-[#6A869E] dark:placeholder:text-[#94a3b8] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setShowResults(false);
                  }}
                  aria-label="Clear search"
                  className="mr-1.5 p-1 text-[#527089] dark:text-[#94a3b8] hover:text-[#0F2940] dark:hover:text-[#f1f5f9]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 450, damping: 28 }}
                className="group shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#0B7FC7] hover:bg-[#096AA6] dark:bg-[#0f6ea8] dark:hover:bg-[#1d84c4] px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-bold text-white btn-primary-tactile transition-colors"
              >
                <span>Search</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                />
              </motion.button>
            </form>

            {/* Real-World Exam Trust Line */}
            <p className="mt-3 text-xs sm:text-[13px] font-medium text-white/85 tracking-wide">
              {lang === "hi"
                ? "SSC CGL · MPPSC · Railway NTPC · MP Police — रोज़ अपडेटेड"
                : "SSC CGL · MPPSC · Railway NTPC · MP Police — Updated Daily"}
            </p>

            {/* Instant Search Results Dropdown */}
            {showResults && normalized.length > 0 && (
              <div
                role="region"
                aria-label="Search results"
                className="absolute left-0 right-0 top-14 z-30 mt-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-left text-[var(--ink)] sky-shadow overflow-hidden divide-y divide-[var(--border)] max-h-72 overflow-y-auto"
              >
                {matchingArticles.length === 0 &&
                matchingResources.length === 0 ? (
                  <p className="p-4 text-xs text-[var(--muted)] text-center">
                    &ldquo;{query}&rdquo; के लिए कोई परिणाम नहीं मिला।
                  </p>
                ) : (
                  <>
                    {matchingArticles.map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => {
                          onSelectArticle(art);
                          setShowResults(false);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--surface-soft)] transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BookOpen
                            className="h-4 w-4 shrink-0 text-[var(--primary)]"
                            strokeWidth={1.75}
                          />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold truncate">
                              {art.headlineHi}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {art.category} · {art.dateLabelHi}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-[var(--muted)]"
                          strokeWidth={1.75}
                        />
                      </button>
                    ))}
                    {matchingResources.map((res) => (
                      <a
                        key={res.id}
                        href={res.href}
                        onClick={() => setShowResults(false)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--surface-soft)] transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText
                            className="h-4 w-4 shrink-0 text-[var(--primary)]"
                            strokeWidth={1.75}
                          />
                          <span className="text-xs sm:text-sm font-semibold truncate">
                            {res.title}
                          </span>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-[var(--muted)]"
                          strokeWidth={1.75}
                        />
                      </a>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Crisp Curved Soft Divider Transition into Page Canvas */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0 overflow-hidden leading-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
            className="w-full h-7 sm:h-10 block"
          >
            <path
              d="M0 48H1440V14C1180 40 940 46 720 46C500 46 260 40 0 14V48Z"
              fill="var(--bg)"
            />
          </svg>
        </div>
      </section>

      {/* 5 Overlapping Quick-Access Tiles */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 -mt-10 sm:-mt-12 relative z-20">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {QUICK_TILES.map((tile, idx) => {
            const IconComp = tile.icon;
            return (
              <motion.a
                key={tile.href}
                href={tile.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: 0.05 * idx,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.96 }}
                className={`group flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-4 text-center sky-shadow sky-shadow-hover hover:border-[var(--sky)] transition-all ${
                  idx === 4 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <div className="flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-[#E6F5FE] dark:bg-[var(--surface-soft)] border border-[#CFE8F7] dark:border-[var(--border)] text-[#0B7FC7] dark:text-[var(--primary)] group-hover:bg-[#0B7FC7] group-hover:border-[#0B7FC7] group-hover:text-white group-hover:scale-110 transition-all duration-200">
                  <IconComp className="h-5 w-5" strokeWidth={2} />
                </div>
                <span className="mt-2.5 text-sm font-bold text-[var(--ink)]">
                  {tile.label}
                </span>
                <span className="text-[11px] font-medium text-[var(--muted)]">
                  {tile.sub}
                </span>
              </motion.a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
