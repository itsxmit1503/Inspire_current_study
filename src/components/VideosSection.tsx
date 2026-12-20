"use client";

import React from "react";
import { Play, Video } from "lucide-react";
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
      className="border-b border-[var(--hairline)] bg-[var(--surface)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              Video Classroom
            </p>
            <h2
              id="videos-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
            >
              {lang === "hi"
                ? "वीडियो क्लासेस एवं रिवीज़न"
                : "Video Classes & Revision"}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
            <Video className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
            {lang === "hi"
              ? "चैप्टर टाइमस्टैम्प के साथ देखें"
              : "Click any class for chapter timestamps"}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {VIDEO_CLASSES.map((video, index) => (
            <article
              key={video.id}
              className="border border-[var(--hairline)] bg-[var(--bg)] flex flex-col justify-between group"
            >
              {/* Crisp Dark-Slate Editorial Thumbnail */}
              <button
                type="button"
                onClick={() => onSelectVideo(video)}
                className="relative aspect-video w-full bg-[#081624] p-4 flex flex-col justify-between text-left overflow-hidden focus:outline-none"
                aria-label={`Play preview for ${video.titleEn}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="border border-[#1A3348] bg-[#0C1D2C] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    {video.tag}
                  </span>
                  <span className="bg-[#06111B]/90 border border-[#1A3348] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#EBF4FA]">
                    {video.duration}
                  </span>
                </div>

                {/* Editorial Frame Center */}
                <div className="flex items-center justify-between gap-3 my-auto">
                  <div>
                    <span className="tabular-nums text-[11px] font-bold text-[#8EA8BD]">
                      EP. 0{index + 1}
                    </span>
                    <p className="mt-0.5 text-sm sm:text-base font-bold text-[#EBF4FA] leading-snug">
                      {lang === "hi" ? video.titleHi : video.titleEn}
                    </p>
                  </div>
                  <div className="h-10 w-10 shrink-0 flex items-center justify-center border border-[#38BDF8] bg-[#0E2A42] text-[#38BDF8] group-hover:bg-[#38BDF8] group-hover:text-[#06111B] transition-colors">
                    <Play className="h-4 w-4 ml-0.5" strokeWidth={1.75} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#8EA8BD]">
                  <span>
                    {video.language} · {video.publishedLabel}
                  </span>
                  <span>{video.chapters.length} Chapters</span>
                </div>
              </button>

              <div className="p-4 flex items-center justify-between gap-3 border-t border-[var(--hairline)]">
                <p className="text-xs text-[var(--muted)] line-clamp-1">
                  {lang === "hi" ? video.descriptionHi : video.descriptionEn}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  className="shrink-0 text-xs font-bold text-[var(--accent)] hover:underline"
                >
                  Watch
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
