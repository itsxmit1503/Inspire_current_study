"use client";

import React from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { Language, VIDEO_CLASSES, VideoClassItem } from "@/data/mockContent";

interface VideosSectionProps {
  lang: Language;
  onSelectVideo: (video: VideoClassItem) => void;
}

export function VideosSection({ lang, onSelectVideo }: VideosSectionProps) {
  return (
    <section
      id="videos"
      aria-labelledby="videos-heading"
      className="py-12 sm:py-16 bg-[var(--surface-soft)]/55 border-y border-[var(--border)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2
          id="videos-heading"
          className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
        >
          {lang === "hi"
            ? "वीडियो क्लासेस (Videos)"
            : "Video Classes & Revision"}
        </h2>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {VIDEO_CLASSES.map((video) => (
            <motion.article
              key={video.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow sky-shadow-hover hover:border-[var(--sky)] transition-all flex flex-col justify-between group"
            >
              {/* Real YouTube / Cover Thumbnail (NO blank blue shade) */}
              <button
                type="button"
                onClick={() => onSelectVideo(video)}
                aria-label={`Play ${video.titleEn}`}
                className="relative aspect-video w-full bg-[#0F2940] overflow-hidden focus:outline-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={video.thumbnailUrl}
                  alt={video.titleEn}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />

                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0F2940] shadow-xs">
                  {video.tag}
                </span>
                <span className="absolute bottom-3 right-3 rounded-full bg-[#0F2940]/85 px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                  {video.duration}
                </span>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-13 w-13 rounded-full bg-white/95 text-[#DC2626] shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play
                      className="h-5 w-5 ml-0.5 fill-current"
                      strokeWidth={1.75}
                    />
                  </div>
                </div>
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-hindi text-base font-extrabold text-[var(--ink)] leading-snug line-clamp-2">
                    {lang === "hi" ? video.titleHi : video.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[var(--muted)] leading-relaxed line-clamp-2">
                    {lang === "hi" ? video.descriptionHi : video.descriptionEn}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--muted)]">
                    {video.language} · {video.publishedLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    className="font-bold text-[var(--primary)] hover:underline"
                  >
                    Watch Class →
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
