"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import { Language, VIDEO_CLASSES, VideoClassItem } from "@/data/mockContent";
import { YouTubeIcon } from "@/components/SocialPlatformIcon";

interface VideosSectionProps {
  lang: Language;
  videos?: VideoClassItem[];
  onSelectVideo: (video: VideoClassItem) => void;
}

export function VideosSection({
  lang,
  videos,
  onSelectVideo,
}: VideosSectionProps) {
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});
  const list = videos && videos.length > 0 ? videos : VIDEO_CLASSES;

  return (
    <section
      id="videos"
      aria-labelledby="videos-heading"
      className="py-12 sm:py-16 bg-[var(--surface-soft)]/55 border-y border-[var(--border)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="videos-heading"
            className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
          >
            {lang === "hi"
              ? "वीडियो क्लासेस (Videos)"
              : "Video Classes & Revision"}
          </h2>
          <a
            href="https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 dark:border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
          >
            <YouTubeIcon className="h-4 w-4 text-[#FF0000]" />
            <span>YouTube (@ics72)</span>
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {list.map((video) => {
            const thumbFailed = brokenThumbs[video.id];
            return (
              <article
                key={video.id}
                className="group rounded-2xl border border-slate-200/80 dark:border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow hover:shadow-lg hover:-translate-y-0.5 hover:border-[var(--sky)] transition-all duration-200 flex flex-col justify-between"
              >
                {/* Clean 16:9 Thumbnail Frame (object-top prevents face cropping) */}
                <button
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  aria-label={`Play ${video.titleEn}`}
                  className="relative block shrink-0 aspect-video w-full bg-[#0F2940] overflow-hidden focus:outline-none"
                >
                  {!thumbFailed ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={video.thumbnailUrl}
                      alt={video.titleEn}
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setBrokenThumbs((prev) => ({
                          ...prev,
                          [video.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-[#0F2940] px-6 text-center text-sm font-bold text-white/90">
                      {video.titleEn}
                    </div>
                  )}

                  {/* Subtle Bottom Gradient Scrim for Crisp Duration */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                  />

                  <span className="absolute bottom-3 right-3 rounded-md bg-black/80 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    {video.duration}
                  </span>

                  {/* Sleek Dark Translucent Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-12 w-12 rounded-full bg-[#0F2940]/75 border border-white/30 text-white shadow-lg flex items-center justify-center group-hover:scale-110 group-hover:bg-[#FF0000] group-hover:border-[#FF0000] transition-all duration-200">
                      <Play
                        className="h-5 w-5 ml-0.5 fill-current"
                        strokeWidth={1.75}
                      />
                    </div>
                  </div>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Minimalist Category Tag Outside Image */}
                    <span className="inline-block rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--primary)]">
                      {video.tag}
                    </span>

                    <h3 className="mt-2 font-hindi text-base font-extrabold text-[var(--ink)] leading-snug line-clamp-2">
                      {lang === "hi" ? video.titleHi : video.titleEn}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[var(--muted)] leading-relaxed line-clamp-2">
                      {lang === "hi" ? video.descriptionHi : video.descriptionEn}
                    </p>
                  </div>

                  {/* Structured Card Footer with Official YouTube Icon */}
                  <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--muted)]">
                      {video.language} · {video.publishedLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectVideo(video)}
                      className="inline-flex items-center gap-1.5 font-bold text-[var(--primary)] hover:underline"
                    >
                      <YouTubeIcon className="h-3.5 w-3.5 text-[#FF0000]" />
                      <span>Watch Class →</span>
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
