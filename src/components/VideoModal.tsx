"use client";

import React, { useEffect, useRef, useState } from "react";
import { Clock, ExternalLink, Play, Video, X } from "lucide-react";
import { Language, VideoClassItem } from "@/data/mockContent";

interface VideoModalProps {
  video: VideoClassItem | null;
  onClose: () => void;
  lang: Language;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

export function VideoModal({
  video,
  onClose,
  lang,
  onNotify,
}: VideoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (video) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [video]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onCloseEvent = () => onClose();
    dialog.addEventListener("close", onCloseEvent);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", onCloseEvent);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  const activeChapter = video?.chapters[activeChapterIdx];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="video-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-2xl border border-[var(--hairline)] p-0 shadow-2xl"
    >
      {video && (
        <div>
          {/* Modal Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] px-5 py-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <Video
                className="h-4 w-4 shrink-0 text-[var(--accent)]"
                strokeWidth={1.75}
              />
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                {video.tag}
              </span>
              <span className="text-xs text-[var(--muted)] tabular-nums">
                · {video.duration}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video preview"
              className="p-1 text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Editorial Video Player Placeholder Frame */}
          <div className="relative aspect-video w-full bg-[#06111B] text-[#EBF4FA] flex flex-col justify-between p-5 sm:p-6 border-b border-[var(--hairline)]">
            <div className="flex items-center justify-between text-xs text-[#8EA8BD]">
              <span>Inspire Current Study · Video Classroom</span>
              <span className="tabular-nums border border-[#1A3348] px-2 py-0.5 text-[11px] text-[#38BDF8]">
                {video.language} · {video.duration}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center text-center my-auto">
              <div className="h-12 w-12 flex items-center justify-center border border-[#38BDF8] bg-[#0E2A42] text-[#38BDF8]">
                <Play className="h-5 w-5 ml-0.5" strokeWidth={1.75} />
              </div>
              <p className="mt-3 text-sm font-bold text-[#EBF4FA]">
                {activeChapter
                  ? `${activeChapter.time} — ${
                      lang === "hi"
                        ? activeChapter.labelHi
                        : activeChapter.labelEn
                    }`
                  : video.titleEn}
              </p>
              <p className="mt-1 text-xs text-[#8EA8BD]">
                Preview player · YouTube embed connects in production
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#8EA8BD] tabular-nums">
              <span>{video.instructor}</span>
              <span>{video.publishedLabel}</span>
            </div>
          </div>

          {/* Episode Info + Chapter Timestamps */}
          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <h3
                id="video-modal-title"
                className="text-lg font-extrabold text-[var(--ink)]"
              >
                {lang === "hi" ? video.titleHi : video.titleEn}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
                {lang === "hi" ? video.descriptionHi : video.descriptionEn}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                Chapter Timestamps
              </p>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {video.chapters.map((ch, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={ch.time}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`flex items-center gap-2.5 border px-3 py-2 text-left text-xs transition-colors ${
                        isActive
                          ? "border-[var(--accent)] bg-[var(--soft-wash)] text-[var(--ink)] font-bold"
                          : "border-[var(--hairline)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 tabular-nums font-bold text-[var(--accent)] shrink-0">
                        <Clock className="h-3 w-3" strokeWidth={1.75} />
                        {ch.time}
                      </span>
                      <span className="truncate">
                        {lang === "hi" ? ch.labelHi : ch.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-4">
              <span className="text-xs text-[var(--muted)]">
                {lang === "hi"
                  ? "पूरा लेक्चर YouTube चैनल पर उपलब्ध होगा।"
                  : "Full lecture opens on YouTube in live build."}
              </span>
              <button
                type="button"
                onClick={() =>
                  onNotify(
                    `Preview mode: "${video.titleEn}" YouTube link will open here.`,
                    "info"
                  )
                }
                className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--bg)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                Open on YouTube
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
