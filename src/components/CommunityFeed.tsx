"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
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
  "Inspiretion",
  "Akashvani",
  "Exam Alert",
  "Current Affairs",
];

export function CommunityFeed({ lang, posts, onNotify }: CommunityFeedProps) {
  const [activeCat, setActiveCat] = useState<"All" | CommunityPostCategory>(
    "All"
  );
  const [slideIdx, setSlideIdx] = useState<Record<string, number>>({});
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
      typeof window !== "undefined" ? `${window.location.origin}/#community` : "";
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
                  : "Community & Quick News Feed"}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {lang === "hi"
                  ? "Inspiretion, आकाशवाणी समाचार व परीक्षा बुलेटिन"
                  : "Inspiretion quotes, Akashvani News & exam bulletins"}
              </p>
            </div>
          </div>

          {/* Category Filter Tabs including "Inspiretion" */}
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
            const imgs = post.images.length > 0 ? post.images : ["/logo.png"];
            const currentSlide = slideIdx[post.id] ?? 0;
            const totalSlides = imgs.length;
            const count = reactionCounts[post.id] ?? post.reactions;
            const hasReacted = reactedIds.includes(post.id);
            const dateLabel = new Date(post.createdAt).toLocaleDateString(
              lang === "hi" ? "hi-IN" : "en-IN",
              { day: "numeric", month: "short", year: "numeric" }
            );

            return (
              <motion.article
                key={post.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow sky-shadow-hover hover:border-[var(--sky)] transition-all flex flex-col justify-between"
              >
                {/* Real Photo(s) on Top with object-cover & 1/N Badge */}
                <div className="relative aspect-[16/10] w-full bg-[#0F2940]/5 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgs[currentSlide]}
                    alt={lang === "hi" ? post.captionHi : post.captionEn}
                    className="h-full w-full object-cover"
                  />

                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#0B7FC7] px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                    {post.category}
                  </span>

                  {totalSlides > 1 && (
                    <>
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-[#0F2940]/80 px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                        {currentSlide + 1}/{totalSlides}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSlide(post.id, totalSlides, -1)}
                        aria-label="Previous photo"
                        className="absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white/90 text-[#0F2940] shadow flex items-center justify-center hover:bg-white"
                      >
                        <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSlide(post.id, totalSlides, 1)}
                        aria-label="Next photo"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white/90 text-[#0F2940] shadow flex items-center justify-center hover:bg-white"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-[var(--muted)] tabular-nums">
                      {dateLabel}
                    </p>
                    <p className="mt-2 font-hindi text-sm text-[var(--ink)] leading-relaxed">
                      {lang === "hi" ? post.captionHi : post.captionEn}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => handleReact(post)}
                      aria-pressed={hasReacted}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        hasReacted
                          ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                      }`}
                    >
                      <Heart
                        className="h-3.5 w-3.5"
                        strokeWidth={2}
                        fill={hasReacted ? "currentColor" : "none"}
                      />
                      <span className="tabular-nums">{count}</span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => handleShare(post)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
                    >
                      <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>{lang === "hi" ? "शेयर करें" : "Share"}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
