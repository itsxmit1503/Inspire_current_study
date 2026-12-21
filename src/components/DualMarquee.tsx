"use client";

import React from "react";

const TOP_HEADLINES = [
  "MPPSC Prelims 2026: Exam Calendar & Syllabus Updated",
  "Daily Current Affairs — 20 दिसंबर 2026 PDF Live",
  "SSC CGL Tier 1: November Revision Booklet Available",
  "MP Police Constable: New GK Notes Added",
];

const BOTTOM_ITEMS = [
  "रोज़ पढ़ो, आगे बढ़ो",
  "SSC CGL",
  "MPPSC Prelims",
  "Railway NTPC",
  "MP Police Constable",
  "Static GK",
  "Hindi + English PDFs",
  "Daily MCQ Quiz",
];

export function TopLiveTicker({ headlines }: { headlines?: string[] }) {
  const items = headlines && headlines.length > 0 ? headlines : TOP_HEADLINES;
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
            {[...items, ...items].map((headline, idx) => (
              <span key={idx} className="inline-flex items-center gap-7">
                <span className="text-white/95">{headline}</span>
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
