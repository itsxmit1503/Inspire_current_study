"use client";

import React from "react";
import { CalendarDays, X } from "lucide-react";
import type { Language } from "@/data/mockContent";
import type { DatePreset } from "@/lib/dateUtils";

interface DateFilterBarProps {
  lang: Language;
  datePreset: DatePreset;
  customDate: string;
  onSelectPreset: (preset: DatePreset) => void;
  onSelectCustomDate: (date: string) => void;
  onClearDate: () => void;
  className?: string;
}

const PRESETS: { id: Exclude<DatePreset, "custom">; labelEn: string; labelHi: string }[] = [
  { id: "all", labelEn: "All Dates", labelHi: "सभी तिथियाँ" },
  { id: "today", labelEn: "Today", labelHi: "आज" },
  { id: "yesterday", labelEn: "Yesterday", labelHi: "कल" },
  { id: "7days", labelEn: "Last 7 Days", labelHi: "पिछले 7 दिन" },
];

export function DateFilterBar({
  lang,
  datePreset,
  customDate,
  onSelectPreset,
  onSelectCustomDate,
  onClearDate,
  className = "",
}: DateFilterBarProps) {
  const hasDateFilter = datePreset !== "all" || Boolean(customDate);

  return (
    <div
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 sky-shadow ${className}`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--muted)] mr-1">
          <CalendarDays className="h-3.5 w-3.5 text-[var(--primary)]" />
          {lang === "hi" ? "दिनांक:" : "Date:"}
        </span>

        {PRESETS.map((p) => {
          const isActive = datePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectPreset(p.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                isActive
                  ? "bg-[var(--primary)] text-white border border-[var(--primary)]"
                  : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
              }`}
            >
              {lang === "hi" ? p.labelHi : p.labelEn}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        <input
          type="date"
          aria-label={lang === "hi" ? "तिथि चुनें" : "Filter by specific date"}
          value={customDate}
          onChange={(e) => onSelectCustomDate(e.target.value)}
          className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none [color-scheme:light] dark:[color-scheme:dark]"
        />
        {hasDateFilter && (
          <button
            type="button"
            onClick={onClearDate}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] hover:border-[var(--sky)] transition-colors"
          >
            <X className="h-3 w-3" />
            <span>{lang === "hi" ? "साफ़ करें" : "Clear"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
