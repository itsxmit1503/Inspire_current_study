"use client";

import React from "react";
import Link from "next/link";
import { TickerItemData } from "@/data/mockContent";

const TOP_HEADLINES = [
  "MPPSC Prelims 2026: Exam Calendar & Syllabus Updated",
  "RPF Constable 220-Page PYQ E-Book (₹49) & Khel Ratna PPTX (₹29) Live",
  "MP Police (SI, ASI, Constable) & UP Police Exam Tracker Updated",
  "TCS/NTA Exam-Grade Hindi & English Typing Test Now Live",
];

const BOTTOM_ITEMS = [
  "रोज़ पढ़ो, आगे बढ़ो",
  "SSC CGL · CHSL",
  "MPPSC Prelims",
  "Railway NTPC · ALP · RPF",
  "MP Police (SI, ASI, Constable)",
  "UP Police",
  "Hindi + English Typing",
  "Daily MCQ Quiz",
];

export function TopLiveTicker({
  headlines,
  tickerItems,
}: {
  headlines?: string[];
  tickerItems?: TickerItemData[];
}) {
  const activeItems =
    tickerItems && tickerItems.length > 0
      ? tickerItems.filter((t) => t.enabled)
      : (headlines && headlines.length > 0 ? headlines : TOP_HEADLINES).map(
          (text, i) => ({
            id: `h-${i}`,
            text,
            link: "/#today",
            enabled: true,
          })
        );

  return (
    <div
      aria-label="Live exam updates"
      className="h-[34px] w-full bg-[#0A69A6] text-white overflow-hidden flex items-center"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center px-3 sm:px-6 gap-3 overflow-hidden">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
          </span>
          LIVE UPDATE
        </span>

        <div className="marquee-wrap relative flex-1 overflow-hidden">
          <div className="animate-marquee-left items-center gap-7 whitespace-nowrap text-xs font-medium">
            {[...activeItems, ...activeItems].map((item, idx) => (
              <span key={`${item.id}-${idx}`} className="inline-flex items-center gap-7">
                <Link href={item.link || "/#today"} className="text-white/95 hover:underline">
                  {item.text}
                </Link>
                <span className="text-white/50" aria-hidden="true">
                  •
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BottomExamStrip() {
  return (
    <div
      aria-label="Supported competitive exams"
      className="h-[38px] w-full bg-[var(--surface-soft)] text-[var(--primary)] border-y border-[var(--border)] overflow-hidden flex items-center"
    >
      <div className="marquee-wrap w-full overflow-hidden">
        <div className="animate-marquee-right items-center gap-6 whitespace-nowrap text-xs font-bold tracking-wide">
          {[...BOTTOM_ITEMS, ...BOTTOM_ITEMS, ...BOTTOM_ITEMS].map(
            (item, idx) => (
              <span key={idx} className="inline-flex items-center gap-6">
                <span>{item}</span>
                <span className="text-[var(--sky)]" aria-hidden="true">
                  ·
                </span>
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
