"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#today", label: "Current Affairs" },
  { href: "#monthly", label: "Monthly" },
  { href: "#ebooks", label: "E-Books" },
  { href: "#videos", label: "Videos" },
  { href: "#quiz", label: "Quiz" },
  { href: "#exams", label: "Exam Calendar" },
  { href: "#join", label: "Join" },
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
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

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
    <header className="sticky top-0 z-40 w-full bg-[var(--sky)] text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16 gap-4">
        {/* Clean Confident Wordmark */}
        <a
          href="#"
          className="text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap focus:outline-none"
        >
          Inspire Current Study
        </a>

        {/* Simple, Readable Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-white/95 hover:text-white transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Controls: Subtle Light/Dark Toggle + Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            title={
              theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </button>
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
                      onClick={() => setMobileOpen(false)}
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
