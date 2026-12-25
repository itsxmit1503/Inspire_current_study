"use client";

import React, { useState } from "react";
import { ShieldAlert } from "lucide-react";
import {
  DEFAULT_DISCLAIMER_EN,
  DEFAULT_DISCLAIMER_HI,
  Language,
  SiteSettingsData,
} from "@/data/mockContent";

interface BottomDisclaimerTickerProps {
  lang: Language;
  settings?: Pick<
    SiteSettingsData,
    "bottomDisclaimerEnabled" | "bottomDisclaimerEn" | "bottomDisclaimerHi"
  > | null;
}

export function BottomDisclaimerTicker({
  lang,
  settings,
}: BottomDisclaimerTickerProps) {
  const [touchPaused, setTouchPaused] = useState(false);

  if (settings && settings.bottomDisclaimerEnabled === false) {
    return null;
  }

  const textEn = settings?.bottomDisclaimerEn?.trim() || DEFAULT_DISCLAIMER_EN;
  const textHi = settings?.bottomDisclaimerHi?.trim() || DEFAULT_DISCLAIMER_HI;
  const activeText = lang === "hi" ? textHi : textEn;

  return (
    <div
      role="region"
      aria-label={lang === "hi" ? "कानूनी अस्वीकरण" : "Legal disclaimer"}
      className="w-full border-t border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] overflow-x-hidden"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2.5 px-3 sm:px-6 h-9 overflow-hidden">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
          <ShieldAlert
            className="h-3 w-3 text-[var(--muted)]"
            strokeWidth={1.8}
          />
          <span>{lang === "hi" ? "अस्वीकरण" : "DISCLAIMER"}</span>
        </span>

        <div
          className="marquee-wrap relative flex-1 overflow-hidden cursor-pointer select-text"
          onClick={() => setTouchPaused((p) => !p)}
          title={
            lang === "hi"
              ? "रोकने/चलाने के लिए क्लिक या होवर करें"
              : "Hover or tap to pause/resume"
          }
        >
          <div
            style={touchPaused ? { animationPlayState: "paused" } : undefined}
            className="animate-marquee-disclaimer items-center gap-12 whitespace-nowrap text-[11px] sm:text-xs font-medium text-[var(--muted)]"
          >
            <span>{activeText}</span>
            <span aria-hidden="true" className="text-[var(--border)]">
              •
            </span>
            <span aria-hidden="true">{activeText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
