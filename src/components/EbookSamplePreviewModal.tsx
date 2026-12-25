"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Lock, X } from "lucide-react";
import type { Language } from "@/data/mockContent";

export interface SamplePreviewTarget {
  id: string;
  title: string;
  priceInr: number;
  images: string[];
}

interface EbookSamplePreviewModalProps {
  target: SamplePreviewTarget | null;
  lang: Language;
  onClose: () => void;
  onBuyUnlock: () => void;
}

export function EbookSamplePreviewModal({
  target,
  lang,
  onClose,
  onBuyUnlock,
}: EbookSamplePreviewModalProps) {
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, onClose]);

  if (!target || target.images.length === 0) return null;

  const isHi = lang === "hi";
  const total = target.images.length;
  const safeIdx = Math.min(pageIdx, total - 1);
  const currentImg = target.images[safeIdx];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ebook-sample-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/65 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 sm:px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Eye className="h-4 w-4 text-[var(--primary)] shrink-0" />
            <h3
              id="ebook-sample-preview-title"
              className="font-hindi text-sm sm:text-base font-extrabold text-[var(--ink)] truncate"
            >
              {target.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? "प्रीव्यू बंद करें" : "Close preview"}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Subtle Watermark / Notice Strip */}
        <div className="border-b border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2 text-center text-[11px] font-bold text-[var(--primary)] shrink-0">
          {isHi
            ? "केवल सैंपल प्रीव्यू • पूरा PDF अनलॉक करने के लिए खरीदें"
            : "Preview Only • Purchase to unlock full PDF"}
        </div>

        {/* Sample Page Viewport */}
        <div className="relative flex-1 overflow-y-auto bg-[var(--bg)] p-4 flex flex-col items-center justify-center min-h-[260px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentImg}
            alt={`${target.title} — Page ${safeIdx + 1}`}
            className="max-h-[58dvh] w-auto rounded-xl border border-[var(--border)] bg-white object-contain shadow-sm"
          />
        </div>

        {/* Footer: Page Controls + Direct Buy/Unlock */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface)] px-4 sm:px-5 py-3 shrink-0">
          <div className="flex items-center gap-2">
            {total > 1 && (
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>{isHi ? "पिछला" : "Prev"}</span>
              </button>
            )}
            <span className="text-xs font-bold text-[var(--muted)] tabular-nums">
              {isHi
                ? `पेज ${safeIdx + 1} / ${total}`
                : `Page ${safeIdx + 1} / ${total}`}
            </span>
            {total > 1 && (
              <button
                type="button"
                disabled={safeIdx === total - 1}
                onClick={() => setPageIdx((i) => Math.min(total - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] disabled:opacity-40"
              >
                <span>{isHi ? "अगला" : "Next"}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onBuyUnlock}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-2 text-xs font-extrabold text-white btn-primary-tactile transition-colors"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>
              {isHi
                ? `पूरा PDF खरीदें (₹${target.priceInr})`
                : `Buy / Unlock Full PDF (₹${target.priceInr})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
