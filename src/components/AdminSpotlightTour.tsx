"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Language } from "@/data/mockContent";
import type { SpotlightStep } from "@/lib/adminSpotlightData";

interface AdminSpotlightTourProps {
  open: boolean;
  steps: SpotlightStep[];
  lang: Language;
  onClose: () => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function AdminSpotlightTour({
  open,
  steps,
  lang,
  onClose,
}: AdminSpotlightTourProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<RectBox | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];

  const measureTarget = useCallback(() => {
    if (!open || !currentStep) {
      setRect(null);
      return;
    }
    setIsMobile(window.innerWidth < 640);
    const el = document.querySelector(
      `[data-tour="${currentStep.target}"]`
    ) as HTMLElement | null;
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: Math.min(window.innerWidth - 8, r.width + pad * 2),
      height: r.height + pad * 2,
    });
  }, [open, currentStep]);

  useEffect(() => {
    if (!open || !currentStep) return;
    const el = document.querySelector(
      `[data-tour="${currentStep.target}"]`
    ) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    }
    const t1 = setTimeout(measureTarget, 80);
    const t2 = setTimeout(measureTarget, 360);

    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [open, currentStep, measureTarget]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !currentStep || steps.length === 0) return null;

  const isHi = lang === "hi";
  const isFirst = safeIdx === 0;
  const isLast = safeIdx === steps.length - 1;

  // Compute desktop floating tooltip position next to the spotlight rect
  const getDesktopTooltipStyle = (): React.CSSProperties => {
    if (!rect || typeof window === "undefined") {
      return {
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      };
    }

    const cardWidth = 360;
    const cardHeightEst = 215;
    const gap = 14;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let top = rect.top + rect.height + gap;
    let left = rect.left;

    // If not enough room below, try above
    if (top + cardHeightEst > vh - 16) {
      const aboveTop = rect.top - cardHeightEst - gap;
      if (aboveTop >= 16) {
        top = aboveTop;
      } else {
        // Otherwise clamp inside viewport vertically
        top = Math.max(16, Math.min(vh - cardHeightEst - 16, rect.top));
        // Try placing to the right or left if room
        if (rect.left + rect.width + gap + cardWidth <= vw - 16) {
          left = rect.left + rect.width + gap;
        } else if (rect.left - gap - cardWidth >= 16) {
          left = rect.left - gap - cardWidth;
        }
      }
    }

    left = Math.max(16, Math.min(vw - cardWidth - 16, left));

    return {
      top: `${top}px`,
      left: `${left}px`,
      width: `${cardWidth}px`,
    };
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spotlight-tour-title"
      className="fixed inset-0 z-[70]"
    >
      {/* Clickable backdrop when no rect or around cutout */}
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Spotlight Cutout Ring (dims everything outside via 9999px solid shadow) */}
      {rect ? (
        <div
          aria-hidden="true"
          style={{
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.65)",
          }}
          className="fixed pointer-events-none rounded-xl border-2 border-[var(--sky)] transition-all duration-200"
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none bg-[#0F172A]/65"
        />
      )}

      {/* Floating Tooltip Card (Bottom sheet on mobile, anchored card on desktop) */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={isMobile ? undefined : getDesktopTooltipStyle()}
        className={
          isMobile
            ? "fixed inset-x-3 bottom-3 z-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] p-4 shadow-2xl space-y-3"
            : "fixed z-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] p-4 shadow-2xl space-y-3 transition-all duration-200"
        }
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)] tabular-nums">
              {isHi
                ? `चरण ${safeIdx + 1} / ${steps.length}`
                : `Step ${safeIdx + 1} of ${steps.length}`}
            </p>
            <h3
              id="spotlight-tour-title"
              className="mt-0.5 text-sm font-extrabold text-[var(--ink)]"
            >
              {isHi ? currentStep.titleHi : currentStep.titleEn}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? "टूर बंद करें" : "End tour"}
            className="p-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="text-xs text-[var(--muted)] leading-relaxed">
          {isHi ? currentStep.bodyHi : currentStep.bodyEn}
        </p>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--ink)]"
          >
            {isHi ? "टूर बंद करें" : "End Tour"}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--sky)] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>{isHi ? "पिछला" : "Back"}</span>
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3 py-1.5 text-[11px] font-extrabold text-white"
              >
                <span>{isHi ? "समाप्त" : "Finish"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3 py-1.5 text-[11px] font-extrabold text-white"
              >
                <span>{isHi ? "अगला" : "Next"}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
