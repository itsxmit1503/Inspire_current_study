"use client";

import React, { useEffect, useRef, useState } from "react";
import { Clock, ExternalLink, Play, X } from "lucide-react";
import { VideoClassItem } from "@/data/mockContent";

interface VideoModalProps {
  video: VideoClassItem | null;
  onClose: () => void;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

export function VideoModal({ video, onClose, onNotify }: VideoModalProps) {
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
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-[var(--border)] p-0 shadow-2xl overflow-hidden"
    >
      {video && (
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--primary)]">
                {video.tag}
              </span>
              <span className="text-xs text-[var(--muted)] tabular-nums">
                {video.duration}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video preview"
              className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="aspect-video w-full bg-gradient-to-br from-[#38B6F2] to-[#0B7FC7] text-white flex flex-col items-center justify-center p-6 text-center">
            <div className="h-14 w-14 rounded-full bg-white text-[#0B7FC7] shadow-lg flex items-center justify-center">
              <Play className="h-6 w-6 ml-0.5 fill-current" strokeWidth={1.75} />
            </div>
            <p className="mt-3 text-base font-extrabold">
              {activeChapter
                ? `${activeChapter.time} — ${activeChapter.labelHi}`
                : video.titleEn}
            </p>
            <p className="mt-1 text-xs text-white/85">
              Preview player · YouTube embed connects in production
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div>
              <h3
                id="video-modal-title"
                className="text-lg font-extrabold text-[var(--ink)]"
              >
                {video.titleEn}
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)] leading-relaxed">
                {video.descriptionHi}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Chapters
              </p>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {video.chapters.map((ch, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={ch.time}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                        isActive
                          ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--ink)] font-bold"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 tabular-nums font-bold text-[var(--primary)] shrink-0">
                        <Clock className="h-3 w-3" strokeWidth={1.75} />
                        {ch.time}
                      </span>
                      <span className="truncate">{ch.labelHi}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-[var(--border)] pt-4">
              <button
                type="button"
                onClick={() =>
                  onNotify(
                    `Preview mode: "${video.titleEn}" opens on YouTube in live build.`,
                    "info"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--primary-hover)] transition-colors"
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
