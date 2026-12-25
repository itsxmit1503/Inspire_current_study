"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Radio,
  Share2,
} from "lucide-react";
import {
  CommunityPostCategory,
  CommunityPostItem,
  Language,
} from "@/data/mockContent";

interface CommunityFeedProps {
  lang: Language;
  posts: CommunityPostItem[];
  onNotify: (message: string, tone?: "info" | "success") => void;
}

const FEED_FILTERS: ("All" | CommunityPostCategory)[] = [
  "All",
  "Inspiration",
  "Akashvani",
  "Exam Alert",
  "Current Affairs",
];

const MONTHS_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_HI = [
  "जन॰", "फ़र॰", "मार्च", "अप्रैल", "मई", "जून",
  "जुल॰", "अग॰", "सित॰", "अक्तू॰", "नव॰", "दिस॰",
];

function formatCommunityDateIst(isoDate: string, lang: Language): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  const ist = new Date(parsed.getTime() + 5.5 * 60 * 60 * 1000);
  const day = ist.getUTCDate();
  const month =
    (lang === "hi" ? MONTHS_HI : MONTHS_EN)[ist.getUTCMonth()] ?? "";
  const year = ist.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function CommunityFeed({ lang, posts, onNotify }: CommunityFeedProps) {
  const [activeCat, setActiveCat] = useState<"All" | CommunityPostCategory>(
    "All"
  );
  const [slideIdx, setSlideIdx] = useState<Record<string, number>>({});
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>(
    {}
  );
  const [reactedIds, setReactedIds] = useState<string[]>([]);

  const visiblePosts = useMemo(() => {
    if (activeCat === "All") return posts;
    return posts.filter((p) => p.category === activeCat);
  }, [posts, activeCat]);

  if (posts.length === 0) return null;

  const handleSlide = (postId: string, total: number, delta: number) => {
    setSlideIdx((prev) => {
      const curr = prev[postId] ?? 0;
      const next = (curr + delta + total) % total;
      return { ...prev, [postId]: next };
    });
  };

  const handleReact = async (post: CommunityPostItem) => {
    if (reactedIds.includes(post.id)) return;
    setReactedIds((prev) => [...prev, post.id]);
    const currentCount = reactionCounts[post.id] ?? post.reactions;
    setReactionCounts((prev) => ({ ...prev, [post.id]: currentCount + 1 }));

    try {
      const res = await fetch("/api/community/react", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reactions?: number };
        if (typeof data.reactions === "number") {
          setReactionCounts((prev) => ({
            ...prev,
            [post.id]: data.reactions!,
          }));
        }
      }
    } catch {
      // Keep optimistic count
    }
  };

  const handleShare = async (post: CommunityPostItem) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/#community`
        : "";
    try {
      if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(
          `${lang === "hi" ? post.captionHi : post.captionEn} — ${url}`
        );
      }
      onNotify("Post link copied to clipboard.", "success");
    } catch {
      onNotify("Post link ready.", "info");
    }
  };

  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="py-12 sm:py-16 bg-[var(--surface-soft)]/45 border-y border-[var(--border)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--primary)]">
              <Radio className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2
                id="community-heading"
                className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
              >
                {lang === "hi"
                  ? "कम्युनिटी एवं त्वरित अपडेट्स"
                  : "Community & Quick Updates"}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {lang === "hi"
                  ? "Inspiration, आकाशवाणी समाचार व परीक्षा बुलेटिन"
                  : "Inspiration quotes, Akashvani News & exam bulletins"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {FEED_FILTERS.map((cat) => {
              const active = activeCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[var(--sky)] text-white btn-primary-tactile"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sky)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visiblePosts.map((post) => {
            const validImgs = (post.images || []).filter(
              (url) =>
                url &&
                !url.includes("logo.png") &&
                !url.includes("icon.png") &&
                !url.includes("inspiretion-quote.png") &&
                !url.includes("inspiration-quote.png") &&
                !url.includes("/resources/") &&
                !brokenUrls[url]
            );
            const isInspirationQuoteCard =
              !validImgs.length && post.category === "Inspiration";
            const currentSlide =
              validImgs.length > 0
                ? (slideIdx[post.id] ?? 0) % validImgs.length
                : 0;
            const activeImg = validImgs[currentSlide];
            const totalSlides = validImgs.length;
            const count = reactionCounts[post.id] ?? post.reactions;
            const hasReacted = reactedIds.includes(post.id);
            const dateLabel = formatCommunityDateIst(post.createdAt, lang);

            return (
              <article
                key={post.id}
                className={`group h-full rounded-2xl border overflow-hidden sky-shadow sky-shadow-hover hover:border-[var(--sky)] hover:-translate-y-0.5 transition-all flex flex-col justify-between ${
                  activeImg
                    ? "border-slate-200/80 dark:border-[var(--border)] bg-[var(--surface)]"
                    : "border-[#D9ECF8] dark:border-[#232b38] border-t-[3px] border-t-[#0f6ea8] dark:border-t-[#1d84c4] bg-[#f8fafc] dark:bg-[#18202c]"
                }`}
              >
                {/* Original 16:9 Image Slot (hidden cleanly if no image; NO logo or duplicate text banner) */}
                {activeImg && (
                  <div className="relative aspect-video w-full bg-slate-100 dark:bg-[#0b0e13] overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeImg}
                      alt={lang === "hi" ? post.captionHi : post.captionEn}
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setBrokenUrls((prev) => ({
                          ...prev,
                          [activeImg]: true,
                        }))
                      }
                      className="h-full w-full object-cover object-center"
                    />

                    {totalSlides > 1 && (
                      <>
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-[#0F2940]/85 px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          {currentSlide + 1}/{totalSlides}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSlide(post.id, totalSlides, -1)}
                          aria-label="Previous photo"
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-[#0F2940]/80 text-white shadow flex items-center justify-center hover:bg-[#0F2940] opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                        >
                          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSlide(post.id, totalSlides, 1)}
                          aria-label="Next photo"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-[#0F2940]/80 text-white shadow flex items-center justify-center hover:bg-[#0F2940] opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                        >
                          <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Styled HTML/CSS Maroon Quote Card for Inspiration posts without a custom uploaded image */}
                {isInspirationQuoteCard && (
                  <div className="relative w-full bg-[#5E1117] dark:bg-[#4A0D12] px-6 py-7 flex flex-col justify-between flex-1 min-h-[210px] border-b border-[var(--border)]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-3 w-1 border-x border-[#FACC15]/75"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-3 w-1 border-x border-[#FACC15]/75"
                    />
                    <div className="flex-1 flex items-center justify-center text-center px-3">
                      <p className="font-hindi text-base sm:text-lg font-bold leading-relaxed text-[#FEF08A]">
                        {lang === "hi" ? post.captionHi : post.captionEn}
                      </p>
                    </div>
                    <p className="mt-3 text-center text-[10px] font-semibold tracking-wide text-[#FDE047]/80">
                      Inspire Current Study · One Step to Success...
                    </p>
                  </div>
                )}

                <div
                  className={`p-5 flex flex-col justify-between ${
                    isInspirationQuoteCard ? "shrink-0 gap-3" : "flex-1 gap-4"
                  }`}
                >
                  {activeImg ? (
                    <div className="border-l-[3px] border-l-[var(--primary)] pl-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--primary)]">
                          {post.category}
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                          {dateLabel}
                        </span>
                      </div>
                      <p className="mt-2.5 font-hindi text-sm text-[var(--ink)] leading-relaxed">
                        {lang === "hi" ? post.captionHi : post.captionEn}
                      </p>
                    </div>
                  ) : isInspirationQuoteCard ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--primary)]">
                        {post.category}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                        {dateLabel}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--primary)]">
                          {post.category}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {dateLabel}
                        </span>
                      </div>
                      <div className="flex-1 flex flex-col justify-center items-center text-center px-4 py-6">
                        <span
                          aria-hidden="true"
                          className="text-4xl leading-none font-serif text-[#0f6ea8] dark:text-[#1d84c4] mb-2 select-none"
                        >
                          &ldquo;
                        </span>
                        <p className="font-hindi text-base sm:text-lg leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                          {lang === "hi" ? post.captionHi : post.captionEn}
                        </p>
                      </div>
                    </>
                  )}

                  <div className="mt-auto pt-3 border-t border-[var(--border)] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleReact(post)}
                      aria-pressed={hasReacted}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all active:scale-95 ${
                        hasReacted
                          ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)] hover:text-[var(--primary)]"
                      }`}
                    >
                      <Heart
                        className="h-3.5 w-3.5"
                        strokeWidth={2}
                        fill={hasReacted ? "currentColor" : "none"}
                      />
                      <span className="tabular-nums">{count}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(post)}
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-[var(--primary)] hover:bg-[var(--surface-soft)] transition-colors"
                    >
                      <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>{lang === "hi" ? "शेयर करें" : "Share"}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
