"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Crown,
  FileCheck2,
  Lock,
} from "lucide-react";
import { Language, TestSeriesItem } from "@/data/mockContent";

interface TestSeriesSectionProps {
  lang: Language;
  items: TestSeriesItem[];
  hasActivePro: boolean;
  isDedicatedPage?: boolean;
}

const PRIORITY_CATEGORIES = [
  "All",
  "SSC",
  "Railways",
  "MP Police/ASI",
  "CPCT",
  "CAPF/BSF HCM",
  "CRPF HCM",
  "SSB HCM",
];

export function TestSeriesSection({
  lang,
  items,
  hasActivePro,
  isDedicatedPage = false,
}: TestSeriesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const present = new Set(items.map((item) => item.examCategory));
    const ordered = PRIORITY_CATEGORIES.filter(
      (cat) => cat === "All" || present.has(cat)
    );
    for (const cat of present) {
      if (!ordered.includes(cat)) ordered.push(cat);
    }
    return ordered;
  }, [items]);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter((item) => item.examCategory === activeCategory);
  }, [items, activeCategory]);

  return (
    <section
      id={isDedicatedPage ? undefined : "test-series"}
      aria-labelledby="test-series-heading"
      className={isDedicatedPage ? "space-y-6" : "py-12 sm:py-16"}
    >
      <div className={isDedicatedPage ? "space-y-6" : "mx-auto max-w-7xl px-4 sm:px-6 space-y-6"}>
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-extrabold text-[var(--primary)]">
              <ClipboardList className="h-3.5 w-3.5" />
              <span>
                {lang === "hi" ? "परीक्षा-वार मॉक टेस्ट" : "Exam-Wise Mock Tests"}
              </span>
            </div>

            {isDedicatedPage ? (
              <h1
                id="test-series-heading"
                className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
              >
                {lang === "hi" ? "टेस्ट सीरीज़" : "Test Series"}
              </h1>
            ) : (
              <h2
                id="test-series-heading"
                className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
              >
                {lang === "hi" ? "परीक्षा-वार टेस्ट सीरीज़" : "Exam-Wise Test Series"}
              </h2>
            )}

            <p className="text-xs sm:text-sm text-[var(--muted)]">
              {lang === "hi"
                ? "SSC, Railways, MP Police/ASI, CPCT, CAPF/BSF, CRPF व SSB HCM के लिए फ्री व प्रो टेस्ट सीरीज़"
                : "Structured Free & Pro mock test series for SSC, Railways, MP Police/ASI, CPCT, CAPF/BSF, CRPF & SSB HCM"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasActivePro ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--success)]/30 bg-[var(--success-bg)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--success)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {lang === "hi" ? "Pro पास सक्रिय" : "Pro Pass Active"}
              </span>
            ) : (
              <Link
                href="/typing-test/plans"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--amber)] hover:opacity-95 px-4 py-1.5 text-xs font-extrabold text-white transition-opacity"
              >
                <Crown className="h-3.5 w-3.5" />
                <span>{lang === "hi" ? "Pro अनलॉक करें" : "Upgrade to Pro"}</span>
              </Link>
            )}

            {!isDedicatedPage && (
              <Link
                href="/test-series"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-bold text-[var(--primary)] hover:border-[var(--sky)] transition-colors"
              >
                <span>{lang === "hi" ? "सभी टेस्ट सीरीज़" : "View All Series"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Exam Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter test series by exam"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-[var(--primary)] text-white border border-[var(--primary)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sky)]"
                }`}
              >
                {cat === "All" ? (lang === "hi" ? "सभी परीक्षाएँ" : "All Exams") : cat}
              </button>
            );
          })}
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow space-y-3">
            <p className="text-sm font-bold text-[var(--ink)]">
              {lang === "hi"
                ? "इस परीक्षा श्रेणी में अभी कोई टेस्ट सीरीज़ उपलब्ध नहीं है।"
                : "No test series available in this exam category yet."}
            </p>
            {activeCategory !== "All" && (
              <button
                type="button"
                onClick={() => setActiveCategory("All")}
                className="rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white"
              >
                {lang === "hi" ? "सभी परीक्षाएँ देखें" : "View All Exams"}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => {
              const isUnlocked = !item.isPro || hasActivePro || Boolean(item.unlocked);
              const actionHref = isUnlocked
                ? item.targetUrl || "/quiz"
                : "/typing-test/plans";

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sky-shadow hover:border-[var(--sky)] transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-0.5 text-[11px] font-extrabold text-[var(--primary)]">
                        {item.examCategory}
                      </span>

                      {item.isPro ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            isUnlocked
                              ? "bg-[var(--success-bg)] text-[var(--success)] border border-[var(--success)]/30"
                              : "bg-[var(--amber-bg)] text-[var(--amber)] border border-[var(--amber)]/30"
                          }`}
                        >
                          <Crown className="h-3 w-3" />
                          {isUnlocked ? "PRO UNLOCKED" : "PRO"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-bg)] border border-[var(--success)]/30 px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--success)]">
                          FREE
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-hindi text-base sm:text-lg font-extrabold text-[var(--ink)] leading-snug">
                        {lang === "hi" ? item.titleHi : item.titleEn}
                      </h3>
                      {(item.descriptionEn || item.descriptionHi) && (
                        <p className="mt-1.5 font-hindi text-xs sm:text-sm text-[var(--muted)] line-clamp-2">
                          {lang === "hi"
                            ? item.descriptionHi || item.descriptionEn
                            : item.descriptionEn || item.descriptionHi}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[var(--border)]">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <FileCheck2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                        {item.testCount}{" "}
                        {lang === "hi" ? "टेस्ट" : item.testCount === 1 ? "Test" : "Tests"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[var(--primary)]" />
                        {item.durationMinutes}{" "}
                        {lang === "hi" ? "मिनट" : "Mins"}
                      </span>
                    </div>

                    {isUnlocked ? (
                      <Link
                        href={actionHref}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white btn-primary-tactile transition-colors"
                      >
                        <span>{lang === "hi" ? "टेस्ट शुरू करें" : "Start Test"}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Link
                        href="/typing-test/plans"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--amber)] hover:opacity-95 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white transition-opacity"
                      >
                        <Lock className="h-4 w-4" />
                        <span>{lang === "hi" ? "Pro अनलॉक करें" : "Unlock Pro"}</span>
                      </Link>
                    )}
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
