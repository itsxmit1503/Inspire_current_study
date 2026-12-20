"use client";

import React, { useEffect, useState } from "react";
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

      {/* Signature "Study Bookmark" Scroll Progress Rail (Desktop lg+) */}
      <aside
        aria-label="Page section progress rail"
        className="hidden lg:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2.5 select-none"
      >
        <div className="relative flex flex-col items-center justify-between h-48 py-1">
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
                className="group relative z-10 flex items-center justify-center w-5 h-5 focus:outline-none"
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
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-[var(--primary)] sky-shadow">
          {percent}%
        </span>
      </aside>
    </>
  );
}
