"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { Language, TICKER_ALERTS } from "@/data/mockContent";

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { href: "#today", labelEn: "Today", labelHi: "आज की खबरें" },
  { href: "#monthly", labelEn: "Monthly PDFs", labelHi: "मासिक PDF" },
  { href: "#ebooks", labelEn: "E-Books", labelHi: "ई-बुक्स" },
  { href: "#videos", labelEn: "Videos", labelHi: "वीडियो" },
  { href: "#quiz", labelEn: "Quiz", labelHi: "क्विज़" },
  { href: "#exams", labelEn: "Exam Calendar", labelHi: "परीक्षा कैलेंडर" },
];

function subscribeTheme(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (e: StorageEvent) => {
    if (e.key === "ics-color-scheme") {
      const metaEl = document.querySelector('meta[name="color-scheme"]');
      metaEl?.setAttribute("content", e.newValue ?? "light dark");
      callback();
    }
  };
  media.addEventListener("change", callback);
  window.addEventListener("storage", onStorage);
  window.addEventListener("ics-theme-change", callback);
  return () => {
    media.removeEventListener("change", callback);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ics-theme-change", callback);
  };
}

function getThemeSnapshot(): "light" | "dark" {
  const meta = document
    .querySelector('meta[name="color-scheme"]')
    ?.getAttribute("content");
  if (meta === "dark") return "dark";
  if (meta === "light") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

export function Header({ lang, onToggleLang, onOpenSearch }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const resolvedTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const handleToggleTheme = () => {
    const mediaDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const systemScheme: "light" | "dark" = mediaDark ? "dark" : "light";
    const target: "light" | "dark" = resolvedTheme === "dark" ? "light" : "dark";
    const metaEl = document.querySelector('meta[name="color-scheme"]');

    try {
      if (target === systemScheme) {
        localStorage.removeItem("ics-color-scheme");
        metaEl?.setAttribute("content", "light dark");
      } else {
        localStorage.setItem("ics-color-scheme", target);
        metaEl?.setAttribute("content", target);
      }
    } catch {
      metaEl?.setAttribute("content", target);
    }
    window.dispatchEvent(new Event("ics-theme-change"));
  };

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--hairline)] bg-[var(--surface)]">
      {/* 1. Minimal Top Announcement Ticker */}
      <div className="border-b border-[var(--hairline)] bg-[var(--bg)] text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-8 gap-3">
          <div className="ticker-wrap relative flex-1 overflow-hidden">
            <div className="animate-ics-marquee items-center gap-8 whitespace-nowrap">
              {[...TICKER_ALERTS, ...TICKER_ALERTS].map((item, idx) => (
                <span
                  key={`${item.id}-${idx}`}
                  className="inline-flex items-center gap-2 text-[var(--muted)]"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--amber)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--ink)]">
                    {lang === "hi" ? item.textHi : item.textEn}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="hidden sm:inline-flex shrink-0 items-center gap-1.5 border-l border-[var(--hairline)] pl-3 text-[11px] font-semibold tracking-wide text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            aria-label="Toggle language between Hindi and English"
          >
            <span className={lang === "hi" ? "text-[var(--accent)]" : ""}>
              हिन्दी
            </span>
            <span aria-hidden="true">/</span>
            <span className={lang === "en" ? "text-[var(--accent)]" : ""}>
              EN
            </span>
          </button>
        </div>
      </div>

      {/* 2. Single-Row Sticky Navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-14 gap-4">
        {/* Brand Wordmark + Geometric Book/Spark Monogram SVG */}
        <a
          href="#"
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1.5"
              y="1.5"
              width="25"
              height="25"
              stroke="var(--accent)"
              strokeWidth="1.75"
              fill="var(--soft-wash)"
            />
            <path
              d="M7 9.5C9.5 8.5 12 9 14 10.5C16 9 18.5 8.5 21 9.5V19.5C18.5 18.5 16 19 14 20.5C12 19 9.5 18.5 7 19.5V9.5Z"
              stroke="var(--ink)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M14 10.5V20.5" stroke="var(--ink)" strokeWidth="1.5" />
            <path
              d="M14 4.5L14.8 6.4L16.7 7.2L14.8 8L14 9.9L13.2 8L11.3 7.2L13.2 6.4L14 4.5Z"
              fill="var(--amber)"
            />
          </svg>
          <div className="flex flex-col leading-none">
            <span className="text-[15px] sm:text-base font-extrabold tracking-tight text-[var(--ink)]">
              Inspire Current Study
            </span>
            <span className="text-[10px] font-medium tracking-wider uppercase text-[var(--muted)] mt-0.5">
              {lang === "hi" ? "रोज़ पढ़ो · आगे बढ़ो" : "Daily Exam Dispatch"}
            </span>
          </div>
        </a>

        {/* Center Navigation Links (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap"
            >
              {lang === "hi" ? link.labelHi : link.labelEn}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Cmd+K Search Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] transition-colors"
            aria-label="Search articles, PDFs, and exams (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">
              {lang === "hi" ? "खोजें" : "Search"}
            </span>
            <kbd className="hidden md:inline-block border border-[var(--hairline)] bg-[var(--surface)] px-1 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--muted)]">
              ⌘K
            </kbd>
          </button>

          {/* Language Switch Pill */}
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center border border-[var(--hairline)] bg-[var(--bg)] px-2 py-1.5 text-xs font-bold tracking-tight hover:border-[var(--accent)] transition-colors"
            aria-label="Switch UI language"
          >
            <span
              className={
                lang === "hi"
                  ? "text-[var(--accent)]"
                  : "text-[var(--muted)]"
              }
            >
              हिं
            </span>
            <span className="mx-1 text-[var(--hairline)]">|</span>
            <span
              className={
                lang === "en"
                  ? "text-[var(--accent)]"
                  : "text-[var(--muted)]"
              }
            >
              EN
            </span>
          </button>

          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            onClick={handleToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--hairline)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            aria-label={
              resolvedTheme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            title={
              resolvedTheme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex lg:hidden h-8 w-8 items-center justify-center border border-[var(--hairline)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#06111B]/55"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="fixed inset-y-0 right-0 w-72 max-w-[85vw] border-l border-[var(--hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between shadow-2xl"
              aria-label="Mobile menu"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
                  <span className="text-sm font-extrabold tracking-tight">
                    Inspire Current Study
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 border border-[var(--hairline)] text-[var(--muted)] hover:text-[var(--ink)]"
                    aria-label="Close menu"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>

                <nav className="mt-4 flex flex-col divide-y divide-[var(--hairline)]">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-3 text-sm font-semibold text-[var(--ink)] hover:text-[var(--accent)] flex items-center justify-between"
                    >
                      <span>{lang === "hi" ? link.labelHi : link.labelEn}</span>
                      <span className="text-xs text-[var(--muted)]">→</span>
                    </a>
                  ))}
                </nav>
              </div>

              <div className="border-t border-[var(--hairline)] pt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleToggleTheme}
                  className="flex-1 inline-flex items-center justify-center gap-2 border border-[var(--hairline)] bg-[var(--bg)] py-2 text-xs font-semibold text-[var(--ink)]"
                >
                  {resolvedTheme === "dark" ? (
                    <>
                      <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Dark Mode
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="border border-[var(--hairline)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                >
                  {lang === "hi" ? "Switch to EN" : "हिन्दी में देखें"}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
