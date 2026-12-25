"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  CURRENT_AFFAIRS,
  CurrentAffairArticle,
  NEWS_CATEGORIES,
  NewsCategory,
} from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";
import { DateFilterBar } from "@/components/DateFilterBar";
import { DatePreset, matchesArticleDateFilter } from "@/lib/dateUtils";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function CurrentAffairsPage() {
  const [articles, setArticles] = useState<CurrentAffairArticle[]>(CURRENT_AFFAIRS);
  const [category, setCategory] = useState<NewsCategory>("All");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customDate, setCustomDate] = useState("");
  const [lang] = useGlobalLang();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as { articles?: CurrentAffairArticle[] };
        if (data.articles?.length) setArticles(data.articles);
      } catch {
        // Keep fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const catOk = category === "All" || a.category === category;
      if (!catOk) return false;
      return matchesArticleDateFilter(a, datePreset, customDate);
    });
  }, [articles, category, datePreset, customDate]);

  return (
    <InnerPageShell title="Current Affairs" backHref="/" backLabel="Home">
      <div className="space-y-6">
        <div>
          <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold">
            {lang === "hi" ? "दैनिक करेंट अफेयर्स" : "Daily Current Affairs"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            {lang === "hi"
              ? "SSC, Railway, MPPSC व पुलिस परीक्षाओं के लिए द्विभाषी सार"
              : "Bilingual exam briefings for SSC, Railway, MPPSC & Police"}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                category === cat
                  ? "bg-[var(--sky)] text-white btn-primary-tactile"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Date-Wise Filter Bar */}
        <DateFilterBar
          lang={lang}
          datePreset={datePreset}
          customDate={customDate}
          onSelectPreset={(preset) => {
            setDatePreset(preset);
            if (preset !== "custom") setCustomDate("");
          }}
          onSelectCustomDate={(val) => {
            setCustomDate(val);
            setDatePreset(val ? "custom" : "all");
          }}
          onClearDate={() => {
            setDatePreset("all");
            setCustomDate("");
          }}
        />

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow space-y-3">
            <p className="text-sm font-bold text-[var(--ink)]">
              {datePreset !== "all"
                ? lang === "hi"
                  ? "इस तिथि के लिए अभी कोई लेख प्रकाशित नहीं हुआ है — कोई अन्य तिथि चुनें या सभी तिथियाँ देखें।"
                  : "No articles published for this date yet — try another date or view All Dates."
                : lang === "hi"
                  ? "चयनित श्रेणी के लिए कोई लेख उपलब्ध नहीं है।"
                  : "No current affairs articles found for the selected category."}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setDatePreset("all");
                setCustomDate("");
              }}
              className="rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-1.5 text-xs font-bold text-white transition-colors"
            >
              {datePreset !== "all"
                ? lang === "hi"
                  ? "सभी तिथियाँ देखें"
                  : "View All Dates"
                : lang === "hi"
                  ? "सभी लेख देखें"
                  : "Show All Articles"}
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((a) => (
            <Link
              key={a.id}
              href={`/current-affairs/${a.slug || a.id}`}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden p-5 sky-shadow hover:border-[var(--sky)] transition-all flex flex-col justify-between"
            >
              <div>
                {a.imageUrl && (
                  <div className="-mx-5 -mt-5 mb-4 aspect-video overflow-hidden bg-[var(--surface-soft)] border-b border-[var(--border)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={a.imageUrl}
                      alt={a.headlineEn}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--surface-soft)] px-3 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                    {a.category}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {lang === "hi" ? a.dateLabelHi : a.dateLabelEn}
                  </span>
                </div>
                <h2 className="mt-3 font-hindi text-base font-extrabold text-[var(--ink)] leading-snug">
                  {lang === "hi" ? a.headlineHi : a.headlineEn}
                </h2>
                <p className="mt-2 font-hindi text-xs sm:text-sm text-[var(--muted)] line-clamp-3">
                  {lang === "hi" ? a.summaryHi : a.summaryEn}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs font-bold text-[var(--primary)]">
                <span>{a.source || "ICS Brief"}</span>
                <span className="inline-flex items-center gap-1">
                  {lang === "hi" ? "पूरा पढ़ें" : "Read Full"}
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>
    </InnerPageShell>
  );
}
