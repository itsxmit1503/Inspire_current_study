"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import {
  CURRENT_AFFAIRS,
  CurrentAffairArticle,
  NEWS_CATEGORIES,
  NewsCategory,
} from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";
import { useGlobalLang } from "@/lib/useGlobalLang";

type DatePreset = "all" | "today" | "yesterday" | "7days" | "custom";

function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function resolveArticleDate(article: CurrentAffairArticle): Date | null {
  if (article.createdAt) {
    const parsed = new Date(article.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
    }
  }
  const label = (article.dateLabelEn || "").trim();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (/^today/i.test(label)) return today;
  if (/^yesterday/i.test(label)) {
    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    return d;
  }
  const daysAgoMatch = label.match(/(\d+)\s*days?\s*ago/i);
  if (daysAgoMatch) {
    const d = new Date(today);
    d.setDate(d.getDate() - Number(daysAgoMatch[1]));
    return d;
  }
  const monthDayMatch = label.match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})(?:,?\s*(\d{4}))?/i
  );
  if (monthDayMatch) {
    const year = monthDayMatch[3] ? Number(monthDayMatch[3]) : now.getFullYear();
    const parsed = new Date(`${monthDayMatch[1]} ${monthDayMatch[2]}, ${year}`);
    if (!Number.isNaN(parsed.getTime())) {
      return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
    }
  }
  return null;
}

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
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const todayKey = toLocalDateKey(today);
    const yesterdayKey = toLocalDateKey(yesterday);

    return articles.filter((a) => {
      const catOk = category === "All" || a.category === category;
      if (!catOk) return false;

      if (datePreset === "all") return true;
      const artDate = resolveArticleDate(a);
      if (!artDate) return false;

      const artKey = toLocalDateKey(artDate);
      if (datePreset === "today") return artKey === todayKey;
      if (datePreset === "yesterday") return artKey === yesterdayKey;
      if (datePreset === "7days") return artDate >= sevenDaysAgo && artDate <= today;
      if (datePreset === "custom" && customDate) return artKey === customDate;
      return true;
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
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 sky-shadow">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--muted)] mr-1">
              <CalendarDays className="h-3.5 w-3.5 text-[var(--primary)]" />
              {lang === "hi" ? "दिनांक:" : "Date:"}
            </span>
            {(
              [
                { id: "all", labelEn: "All Dates", labelHi: "सभी तिथियाँ" },
                { id: "today", labelEn: "Today", labelHi: "आज" },
                { id: "yesterday", labelEn: "Yesterday", labelHi: "कल" },
                { id: "7days", labelEn: "Last 7 Days", labelHi: "पिछले 7 दिन" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setDatePreset(p.id);
                  if (p.id !== "all") setCustomDate("");
                }}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  datePreset === p.id
                    ? "bg-[var(--primary)] text-white"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                }`}
              >
                {lang === "hi" ? p.labelHi : p.labelEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              aria-label={lang === "hi" ? "तिथि चुनें" : "Filter by specific date"}
              value={customDate}
              onChange={(e) => {
                const val = e.target.value;
                setCustomDate(val);
                setDatePreset(val ? "custom" : "all");
              }}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-bold text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none"
            />
            {(datePreset !== "all" || category !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setCategory("All");
                  setDatePreset("all");
                  setCustomDate("");
                }}
                className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold text-[var(--primary)] hover:border-[var(--sky)]"
              >
                {lang === "hi" ? "रीसेट" : "Reset"}
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow">
            <p className="text-sm font-bold text-[var(--ink)]">
              {lang === "hi"
                ? "चयनित श्रेणी या तिथि के लिए कोई लेख उपलब्ध नहीं है।"
                : "No current affairs articles found for the selected category or date."}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setDatePreset("all");
                setCustomDate("");
              }}
              className="mt-3 rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white"
            >
              {lang === "hi" ? "सभी लेख देखें" : "Show All Articles"}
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
