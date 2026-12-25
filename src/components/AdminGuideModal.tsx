"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpenCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  HelpCircle,
  Sparkles,
  X,
} from "lucide-react";
import type { Language } from "@/data/mockContent";
import {
  ADMIN_TAB_GUIDES,
  ADMIN_TOUR_STEPS,
  AdminTabId,
} from "@/lib/adminI18n";

interface AdminGuideModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onJumpToTab?: (tab: AdminTabId) => void;
}

export function AdminGuideModal({
  open,
  lang,
  onClose,
  onJumpToTab,
}: AdminGuideModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const total = ADMIN_TOUR_STEPS.length;
  const step = ADMIN_TOUR_STEPS[stepIdx] ?? ADMIN_TOUR_STEPS[0];
  const isHi = lang === "hi";
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === total - 1;

  const title = isHi ? step.titleHi : step.titleEn;
  const what = isHi ? step.whatHi : step.whatEn;
  const bullets = isHi ? step.stepsHi : step.stepsEn;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-guide-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl overflow-hidden"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-soft)] px-4 sm:px-6 py-3.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)] tabular-nums">
                {isHi
                  ? `एडमिन गाइड · चरण ${stepIdx + 1} / ${total}`
                  : `Admin Guide · Step ${stepIdx + 1} of ${total}`}
              </p>
              <h2
                id="admin-guide-modal-title"
                className="text-sm sm:text-base font-extrabold text-[var(--ink)] truncate"
              >
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? "गाइड बंद करें" : "Close guide"}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-[var(--bg)] shrink-0">
          <div
            className="h-full bg-[var(--primary)] transition-all duration-200"
            style={{ width: `${((stepIdx + 1) / total) * 100}%` }}
          />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {/* Quick Step Selector */}
          <div className="flex flex-wrap gap-1.5">
            {ADMIN_TOUR_STEPS.map((s, idx) => {
              const active = idx === stepIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    active
                      ? "bg-[var(--primary)] text-white"
                      : "border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--sky)] hover:text-[var(--ink)]"
                  }`}
                >
                  {idx + 1}. {isHi ? s.titleHi : s.titleEn}
                </button>
              );
            })}
          </div>

          {/* What it does */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)] mb-1">
              {isHi ? "यह सेक्शन क्या करता है?" : "What This Section Does"}
            </p>
            <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
              {what}
            </p>
          </div>

          {/* Step-by-step instructions */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
              {isHi ? "कैसे इस्तेमाल करें (स्टेप-बाय-स्टेप)" : "Step-by-Step Instructions"}
            </p>
            <ol className="space-y-2.5">
              {bullets.map((line, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs sm:text-sm text-[var(--ink)] leading-relaxed"
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-soft)] text-[11px] font-extrabold text-[var(--primary)] tabular-nums mt-0.5">
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </div>

          {onJumpToTab && step.tabId !== "security" && (
            <div>
              <button
                type="button"
                onClick={() => {
                  onJumpToTab(step.tabId as AdminTabId);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] hover:border-[var(--sky)] transition-colors"
              >
                <BookOpenCheck className="h-3.5 w-3.5" />
                <span>
                  {isHi ? `"${title}" टैब खोलें` : `Open "${title}" Tab`}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--bg)] px-4 sm:px-6 py-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)]"
          >
            {isHi ? "स्किप करें" : "Skip"}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>{isHi ? "पिछला" : "Previous"}</span>
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-2 text-xs font-extrabold text-white"
              >
                <span>{isHi ? "समाप्त करें" : "Finish"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(total - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-2 text-xs font-extrabold text-white"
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

interface AdminTabGuideCardProps {
  tab: AdminTabId;
  lang: Language;
  onStartTour: () => void;
  onOpenFullGuide: () => void;
}

export function AdminTabGuideCard({
  tab,
  lang,
  onStartTour,
  onOpenFullGuide,
}: AdminTabGuideCardProps) {
  const [expanded, setExpanded] = useState(false);
  const guide = ADMIN_TAB_GUIDES[tab];
  if (!guide) return null;

  const isHi = lang === "hi";
  const title = isHi ? guide.titleHi : guide.titleEn;
  const steps = isHi ? guide.stepsHi : guide.stepsEn;

  return (
    <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex items-center gap-2 text-left min-w-0 flex-1"
        >
          <HelpCircle className="h-4 w-4 text-[var(--primary)] shrink-0" />
          <span className="text-xs font-extrabold text-[var(--ink)] truncate">
            {isHi ? `कैसे इस्तेमाल करें? — ${title}` : `How to Use — ${title}`}
          </span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5 text-[var(--muted)] shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-[var(--muted)] shrink-0" />
          )}
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onStartTour}
            className="rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3 py-1 text-[11px] font-extrabold text-white transition-colors"
          >
            {isHi ? "टूर शुरू करें" : "Start Tour"}
          </button>
          <button
            type="button"
            onClick={onOpenFullGuide}
            className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] hover:border-[var(--sky)]"
          >
            {isHi ? "पूरा गाइड" : "Full Guide"}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3">
          <ol className="space-y-1.5 text-xs text-[var(--ink)]">
            {steps.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="font-extrabold text-[var(--primary)] tabular-nums shrink-0">
                  {idx + 1}.
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
