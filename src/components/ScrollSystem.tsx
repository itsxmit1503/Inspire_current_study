"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";

const RAIL_SECTIONS = [
  { id: "top", label: "Home" },
  { id: "today", label: "CA" },
  { id: "monthly", label: "PDFs" },
  { id: "ebooks", label: "E-Books" },
  { id: "quiz", label: "Quiz" },
  { id: "exams", label: "Exams" },
];

export function ScrollSystem() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  const [percent, setPercent] = useState(0);
  const [activeId, setActiveId] = useState("top");
  const railRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setPercent(Math.round(latest * 100));
    if (latest < 0.06) {
      setActiveId("top");
    }
  });

  useEffect(() => {
    const observeIds = RAIL_SECTIONS.filter((s) => s.id !== "top").map(
      (s) => s.id
    );
    const els = observeIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 160) {
          setActiveId("top");
          return;
        }
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.4] }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleJump = (id: string) => {
    setActiveId(id);
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const scrubToClientY = (clientY: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (clientY - rect.top) / Math.max(1, rect.height))
    );
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * maxScroll, behavior: "auto" });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Let dot buttons handle their own click-to-jump without starting drag unless moved
    if ((e.target as HTMLElement).closest("button")) return;
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubToClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    scrubToClientY(e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <>
      {/* Top Reading Progress Bar (Mobile + Desktop, glued under sticky header) */}
      <div
        aria-hidden="true"
        className="fixed top-16 inset-x-0 z-30 h-[2.5px] pointer-events-none bg-transparent"
      >
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#38B6F2] to-[#0B7FC7]"
        />
      </div>

      {/* Signature "Study Bookmark" Scroll Progress Rail (Desktop lg+, right-4) */}
      <aside
        aria-label="Page section progress rail"
        className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2.5 select-none"
      >
        <div
          ref={railRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title="Click dots to jump or drag rail to scroll"
          className="relative flex flex-col items-center justify-between h-52 w-6 py-1 cursor-ns-resize touch-none"
        >
          {/* Vertical 2px Track */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] rounded-full bg-[#CFE8F7] dark:bg-[#1E3B57] overflow-hidden"
          >
            <motion.div
              style={{ scaleY: smoothProgress }}
              className="h-full w-full origin-top bg-[#0B7FC7] dark:bg-[#38B6F2]"
            />
          </div>

          {/* 6 Clickable Section Dots */}
          {RAIL_SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleJump(sec.id)}
                aria-label={`Jump to ${sec.label}`}
                aria-current={isActive ? "location" : undefined}
                className="group relative z-10 flex items-center justify-center w-5 h-5 cursor-pointer focus:outline-none"
              >
                {/* Floating Tooltip on Hover */}
                <span className="pointer-events-none absolute right-7 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink)] sky-shadow opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
                  {sec.label}
                </span>

                {/* Dot / Expanded Active Pill */}
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className={
                    isActive
                      ? "w-[6px] h-[18px] rounded-full bg-[#0B7FC7] dark:bg-[#38B6F2] shadow-[0_0_10px_rgba(56,182,242,0.65)]"
                      : "w-2 h-2 rounded-full bg-[var(--surface)] border-[1.5px] border-[#0B7FC7] dark:border-[#38B6F2] group-hover:scale-125 transition-transform"
                  }
                />
              </button>
            );
          })}
        </div>

        {/* Live Percentage Indicator */}
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-[var(--primary)] sky-shadow">
          {percent}%
        </span>
      </aside>
    </>
  );
}
