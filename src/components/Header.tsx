"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#today", id: "today", label: "Current Affairs" },
  { href: "#monthly", id: "monthly", label: "Monthly" },
  { href: "#ebooks", id: "ebooks", label: "E-Books" },
  { href: "#videos", id: "videos", label: "Videos" },
  { href: "#quiz", id: "quiz", label: "Quiz" },
  { href: "#exams", id: "exams", label: "Exam Calendar" },
  { href: "#join", id: "join", label: "Join" },
];

function subscribeTheme(callback: () => void) {
  window.addEventListener("ics-theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("ics-theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("today");

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  // Seamless at top, crisp hairline + soft shadow once scrolled > 40px
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active nav indicator tracking visible section
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.4] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleToggleTheme = () => {
    const nextDark = theme !== "dark";
    const metaEl = document.querySelector('meta[name="color-scheme"]');
    if (nextDark) {
      document.documentElement.classList.add("dark");
      metaEl?.setAttribute("content", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      metaEl?.setAttribute("content", "light");
    }
    try {
      localStorage.setItem("ics-theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event("ics-theme-change"));
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-[var(--sky)] text-white transition-all duration-200 ${
        isScrolled
          ? "border-b border-white/25 shadow-[0_6px_20px_-4px_rgba(11,127,199,0.28)]"
          : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16 gap-4">
        <a
          href="#"
          className="text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap focus:outline-none"
        >
          Inspire Current Study
        </a>

        {/* Navigation with Animated Active Indicator */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveSection(link.id)}
                className={`relative px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap rounded-full ${
                  isActive ? "text-white" : "text-white/85 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="header-active-nav"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white/18"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 450, damping: 28 }}
            onClick={handleToggleTheme}
            aria-label={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            title={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <motion.span
              animate={{ rotate: theme === "dark" ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="inline-flex"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              )}
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </motion.button>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0F2940]/45"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-[var(--surface)] text-[var(--ink)] p-5 flex flex-col justify-between shadow-2xl border-l border-[var(--border)]"
              aria-label="Mobile menu"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                  <span className="text-base font-extrabold text-[var(--primary)]">
                    Inspire Current Study
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="p-1.5 rounded-full bg-[var(--surface-soft)] text-[var(--ink)]"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>

                <nav className="mt-4 flex flex-col divide-y divide-[var(--border)]">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => {
                        setActiveSection(link.id);
                        setMobileOpen(false);
                      }}
                      className="py-3 text-sm font-semibold text-[var(--ink)] hover:text-[var(--primary)] flex items-center justify-between"
                    >
                      <span>{link.label}</span>
                      <span className="text-xs text-[var(--muted)]">→</span>
                    </a>
                  ))}
                </nav>
              </div>

              <button
                type="button"
                onClick={handleToggleTheme}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] py-2.5 text-xs font-bold text-[var(--ink)]"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="h-4 w-4" strokeWidth={1.75} />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4" strokeWidth={1.75} />
                    Dark Mode
                  </>
                )}
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
