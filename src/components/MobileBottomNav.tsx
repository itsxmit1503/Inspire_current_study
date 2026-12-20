"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  FileText,
  Newspaper,
  PlayCircle,
} from "lucide-react";

const MOBILE_TABS = [
  { href: "#today", id: "today", label: "Today", icon: Newspaper },
  { href: "#monthly", id: "monthly", label: "PDFs", icon: FileText },
  { href: "#videos", id: "videos", label: "Videos", icon: PlayCircle },
  { href: "#quiz", id: "quiz", label: "Quiz", icon: CheckCircle2 },
  { href: "#exams", id: "exams", label: "Exams", icon: CalendarDays },
];

export function MobileBottomNav() {
  const [activeId, setActiveId] = useState("today");

  useEffect(() => {
    const els = MOBILE_TABS.map((t) => document.getElementById(t.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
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

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm shadow-[0_-6px_20px_-6px_rgba(11,127,199,0.16)]"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {MOBILE_TABS.map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeId === tab.id;
          return (
            <motion.a
              key={tab.id}
              href={tab.href}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 450, damping: 28 }}
              onClick={() => setActiveId(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
                isActive ? "text-[var(--primary)]" : "text-[var(--muted)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-bottom-nav"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute top-0 h-[3px] w-8 rounded-b-full bg-[var(--sky)]"
                />
              )}
              <IconComp
                className="h-5 w-5"
                strokeWidth={isActive ? 2.1 : 1.75}
              />
              <span>{tab.label}</span>
            </motion.a>
          );
        })}
      </div>
    </nav>
  );
}
