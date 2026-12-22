"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  Clock,
  LogIn,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Language } from "@/data/mockContent";
import type { AuthUser } from "@/components/LoginModal";

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  user: AuthUser | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

import {
  InstagramIcon,
  TelegramIcon,
  YouTubeIcon,
} from "@/components/SocialPlatformIcon";

const NAV_LINKS = [
  { href: "#today", id: "today", labelEn: "Current Affairs", labelHi: "करेंट अफेयर्स" },
  { href: "#monthly", id: "monthly", labelEn: "PDFs & PPT", labelHi: "PDF / PPT" },
  { href: "#ebooks", id: "ebooks", labelEn: "E-Books", labelHi: "ई-बुक्स" },
  { href: "#videos", id: "videos", labelEn: "Videos", labelHi: "वीडियो" },
  { href: "#quiz", id: "quiz", labelEn: "Quiz", labelHi: "क्विज़" },
  { href: "/typing-test", id: "typing", labelEn: "Typing Test", labelHi: "टाइपिंग टेस्ट" },
  { href: "#exams", id: "exams", labelEn: "Exam Calendar", labelHi: "परीक्षा कैलेंडर" },
  { href: "#join", id: "join", labelEn: "Join", labelHi: "जुड़ें" },
];

const EXAM_QUICK_FILTERS = [
  { label: "MP Police", tag: "MP Police" },
  { label: "Railways", tag: "Railways" },
  { label: "UP Police", tag: "UP Police" },
  { label: "UPSC", tag: "UPSC" },
  { label: "SSC", tag: "SSC" },
  { label: "MPPSC", tag: "MPPSC" },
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

function formatLiveDateTime(date: Date): string {
  const datePart = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return `${datePart} · ${timePart}`;
}

export function Header({
  lang,
  onToggleLang,
  user,
  onOpenLogin,
  onLogout,
}: HeaderProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("today");
  const [activeExamTag, setActiveExamTag] = useState<string | null>(null);
  const [liveTimeStr, setLiveTimeStr] = useState<string>("");

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  // Live ANI-style date & clock (client timezone, updates every second)
  useEffect(() => {
    const updateClock = () => setLiveTimeStr(formatLiveDateTime(new Date()));
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyTouch = document.body.style.touchAction;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.touchAction = prevBodyTouch;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-shadow duration-200 ${
        isScrolled
          ? "shadow-[0_6px_20px_-4px_rgba(11,127,199,0.26)]"
          : ""
      }`}
    >
      {/* Row 1: Top Brand & Live Date/Clock Bar */}
      <div className="bg-[var(--surface)] border-b border-[var(--border)]">
        <div className="mx-auto flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] max-w-7xl px-3 sm:px-6 h-14 sm:h-16 gap-2">
          {/* Left: Live Daily Date & Clock (ANI News Style) */}
          <div className="hidden md:flex md:justify-self-start items-center gap-1.5 text-xs font-semibold text-[var(--muted)] tabular-nums min-w-0">
            <Clock
              className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]"
              strokeWidth={2}
            />
            <span className="truncate">
              {liveTimeStr || "Sunday, December 20, 2026"}
            </span>
          </div>

          {/* Center: Official Logo + Red/Black/Green Brand Name in Crisp White Pill */}
          <a
            href="#"
            className="md:justify-self-center inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-white border border-[#D9ECF8] px-2.5 sm:px-4 py-1 shadow-xs focus:outline-none shrink-0"
          >
            <span className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full overflow-hidden bg-white flex items-center justify-center">
              <Image
                src="/images/logo.png"
                alt="Inspire Current Study Logo"
                width={72}
                height={72}
                priority
                unoptimized
                className="h-full w-full object-contain"
              />
            </span>

            <div className="flex flex-col leading-none">
              <span className="text-[13px] sm:text-base font-extrabold tracking-tight whitespace-nowrap">
                <span className="text-[#E53935]">Inspire</span>{" "}
                <span className="text-[#111827]">Current</span>{" "}
                <span className="text-[#1B7A2C]">Study</span>
              </span>
              <span className="hidden sm:block text-[9px] font-bold tracking-wide text-[#0B7FC7] mt-0.5">
                One Step to Success...
              </span>
            </div>
          </a>

          {/* Right: Language Toggle, Login, Theme Toggle, Mobile Menu */}
          <div className="md:justify-self-end flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* हिं | EN Language Toggle */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onToggleLang}
              aria-label="Toggle language between Hindi and English"
              className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1.5 text-xs font-extrabold tracking-tight hover:border-[var(--sky)] transition-colors"
            >
              <span
                className={
                  lang === "hi"
                    ? "text-[var(--primary)]"
                    : "text-[var(--muted)]"
                }
              >
                हिं
              </span>
              <span className="mx-1 text-[var(--border)]">|</span>
              <span
                className={
                  lang === "en"
                    ? "text-[var(--primary)]"
                    : "text-[var(--muted)]"
                }
              >
                EN
              </span>
            </motion.button>

            {/* Admin Link + Login / User Badge */}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1.5 text-xs font-extrabold text-[var(--primary)] hover:border-[var(--sky)] transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Admin</span>
              </Link>
            )}

            {user ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={onLogout}
                title={`Signed in as ${user.email} (click to sign out)`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] hover:border-[var(--sky)] transition-colors"
              >
                <UserCheck className="h-3.5 w-3.5" strokeWidth={2} />
                <span className="max-w-[90px] truncate">{user.name}</span>
                <LogOut className="h-3 w-3 opacity-70" strokeWidth={2} />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={onOpenLogin}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3.5 py-1.5 text-xs font-bold text-white btn-primary-tactile transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{lang === "hi" ? "लॉगिन" : "Login"}</span>
              </motion.button>
            )}

            {/* Theme Toggle */}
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
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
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

            {/* Mobile Hamburger */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex md:hidden h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--sky)] text-white"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.75} />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Row 2: Desktop (Scroll-Spy Left + 6 Exam Filter Pills Right) | Mobile (Scrollable Exam Pill Strip Only) */}
      <div className="bg-[var(--sky)] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 h-10 sm:h-11 gap-3">
          {/* Desktop Main Scroll-Spy Links (hidden on mobile < md) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-0.5 lg:gap-1 min-w-0"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setActiveSection(link.id)}
                  className={`relative px-2 lg:px-2.5 py-1 text-[11px] lg:text-xs font-bold transition-colors whitespace-nowrap rounded-full ${
                    isActive ? "text-white" : "text-white/90 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="header-active-nav"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white/20"
                    />
                  )}
                  <span className="relative z-10">
                    {lang === "hi" ? link.labelHi : link.labelEn}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Desktop Right: 6 Exam Filter Pills ONLY (hidden on mobile < md) */}
          <div
            aria-label="Exam quick filters"
            className="hidden md:flex items-center gap-1 lg:gap-1.5 shrink-0"
          >
            {EXAM_QUICK_FILTERS.map((exam) => {
              const selected = activeExamTag === exam.tag;
              return (
                <a
                  key={exam.tag}
                  href={`/#exams?tag=${encodeURIComponent(exam.tag)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const nextTag = selected ? null : exam.tag;
                    setActiveExamTag(nextTag);
                    window.dispatchEvent(
                      new CustomEvent("ics-filter-exam", { detail: nextTag })
                    );
                    const target = document.getElementById("exams");
                    if (target) {
                      target.scrollIntoView({ behavior: "smooth" });
                    } else {
                      router.push(`/#exams?tag=${encodeURIComponent(exam.tag)}`);
                    }
                  }}
                  className={`shrink-0 rounded-full px-2 lg:px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-colors ${
                    selected
                      ? "bg-white text-[var(--primary)] shadow-xs"
                      : "bg-white/15 hover:bg-white/25 text-white"
                  }`}
                >
                  {exam.label}
                </a>
              );
            })}
          </div>

          {/* Mobile (< md): Single-Row Horizontally Scrollable Exam Pill Strip ONLY */}
          <div
            aria-label="Mobile exam quick filters"
            className="flex md:hidden flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap snap-x snap-proximity [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] px-3 py-2 w-full"
          >
            {EXAM_QUICK_FILTERS.map((exam) => {
              const selected = activeExamTag === exam.tag;
              return (
                <a
                  key={exam.tag}
                  href={`/#exams?tag=${encodeURIComponent(exam.tag)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const nextTag = selected ? null : exam.tag;
                    setActiveExamTag(nextTag);
                    window.dispatchEvent(
                      new CustomEvent("ics-filter-exam", { detail: nextTag })
                    );
                    const target = document.getElementById("exams");
                    if (target) {
                      target.scrollIntoView({ behavior: "smooth" });
                    } else {
                      router.push(`/#exams?tag=${encodeURIComponent(exam.tag)}`);
                    }
                  }}
                  className={`snap-start shrink-0 rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
                    selected
                      ? "bg-white text-[var(--primary)] shadow-xs"
                      : "bg-white/15 hover:bg-white/25 text-white"
                  }`}
                >
                  {exam.label}
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Razor-Thin Reading Progress Bar Glued Underneath Sticky Header */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-transparent pointer-events-none"
      >
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#38B6F2] to-[#0B7FC7]"
        />
      </div>

      {/* Mobile Slide-Over Drawer (Portaled to document.body above MobileBottomNav) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <div className="fixed inset-0 z-[100] h-[100dvh] md:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMobileOpen(false)}
                  className="fixed inset-0 bg-[#0F2940]/50 touch-none"
                  aria-hidden="true"
                />
                <motion.aside
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  className="relative ml-auto flex flex-col h-[100dvh] w-[82%] max-w-[320px] bg-[var(--surface)] text-[var(--ink)] shadow-2xl border-l border-[var(--border)]"
                  aria-label="Mobile menu"
                >
                  {/* Top Header (shrink-0) */}
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-[var(--border)]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold">
                        <span className="text-[#E53935]">Inspire</span>{" "}
                        <span className="text-[var(--ink)]">Current</span>{" "}
                        <span className="text-[#1B7A2C]">Study</span>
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
                    <p className="mt-2 text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                      {liveTimeStr}
                    </p>
                  </div>

                  {/* Middle Nav Links (independently scrollable) */}
                  <nav className="flex-1 overflow-y-auto overscroll-contain px-5 py-2 flex flex-col divide-y divide-[var(--border)]">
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
                        <span>{lang === "hi" ? link.labelHi : link.labelEn}</span>
                        <span className="text-xs text-[var(--muted)]">→</span>
                      </a>
                    ))}
                  </nav>

                  {/* Bottom Actions (shrink-0 + safe area) */}
                  <div className="shrink-0 border-t border-[var(--border)] px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-2.5">
                    <div className="flex items-center justify-center gap-2 pb-1">
                      <a
                        href="https://youtube.com/@ics72"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold"
                      >
                        <YouTubeIcon className="h-3.5 w-3.5 text-[#FF0000]" />
                        YT
                      </a>
                      <a
                        href="https://www.instagram.com/inspire_current_study01/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold"
                      >
                        <InstagramIcon className="h-3.5 w-3.5 text-[#E1306C]" />
                        IG
                      </a>
                      <a
                        href="https://t.me/InspireCurrentStudy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold"
                      >
                        <TelegramIcon className="h-3.5 w-3.5 text-[#0088CC]" />
                        TG
                      </a>
                    </div>
                    {user?.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[var(--primary)] bg-[var(--surface-soft)] py-2 text-xs font-bold text-[var(--primary)]"
                      >
                        <ShieldCheck className="h-4 w-4" strokeWidth={2} />
                        Admin Dashboard
                      </Link>
                    )}

                    {user ? (
                      <button
                        type="button"
                        onClick={() => {
                          onLogout();
                          setMobileOpen(false);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] py-2 text-xs font-bold text-[var(--primary)]"
                      >
                        <UserCheck className="h-4 w-4" strokeWidth={2} />
                        {user.name} (Sign Out)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          onOpenLogin();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--primary)] py-2.5 text-xs font-bold text-white btn-primary-tactile"
                      >
                        <LogIn className="h-4 w-4" strokeWidth={2} />
                        {lang === "hi" ? "लॉगिन करें" : "Login"}
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onToggleLang}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] py-2 text-xs font-bold text-[var(--ink)]"
                      >
                        {lang === "hi" ? "English (EN)" : "हिन्दी (हिं)"}
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleTheme}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] py-2 text-xs font-bold text-[var(--ink)]"
                      >
                        {theme === "dark" ? (
                          <>
                            <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                            Light
                          </>
                        ) : (
                          <>
                            <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                            Dark
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
}
