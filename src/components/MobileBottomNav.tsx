"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Home,
  Keyboard,
  Newspaper,
} from "lucide-react";

export const MOBILE_NAV_TABS = [
  { href: "/", id: "home", label: "Home", icon: Home },
  { href: "/current-affairs", id: "ca", label: "CA", icon: Newspaper },
  { href: "/ebooks", id: "library", label: "Library", icon: BookOpen },
  { href: "/typing-test", id: "typing", label: "Typing", icon: Keyboard },
  { href: "/quiz", id: "quiz", label: "Quiz", icon: CheckCircle2 },
  { href: "/exams", id: "exams", label: "Exams", icon: CalendarDays },
];

export function getMobileTabIndex(pathname: string): number {
  if (pathname.startsWith("/current-affairs")) return 1;
  if (pathname.startsWith("/ebooks")) return 2;
  if (pathname.startsWith("/typing-test")) return 3;
  if (pathname.startsWith("/quiz")) return 4;
  if (pathname.startsWith("/exams")) return 5;
  return 0;
}

const PUBLIC_BOTTOM_NAV_ROUTES = [
  "/",
  "/current-affairs",
  "/ebooks",
  "/typing-test",
  "/test-series",
  "/quiz",
  "/exams",
  "/dashboard",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/refund-policy",
  "/disclaimer",
];

function isPublicBottomNavRoute(pathname: string): boolean {
  if (pathname === "/") return true;
  return PUBLIC_BOTTOM_NAV_ROUTES.some(
    (route) =>
      route !== "/" &&
      (pathname === route || pathname.startsWith(`${route}/`))
  );
}

export function MobileBottomNav() {
  const pathname = usePathname() || "/";
  if (!isPublicBottomNavRoute(pathname)) return null;

  const activeIndex = getMobileTabIndex(pathname);

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm shadow-[0_-6px_20px_-6px_rgba(11,127,199,0.16)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-6 h-16 px-1">
        {MOBILE_NAV_TABS.map((tab, idx) => {
          const IconComp = tab.icon;
          const isActive = idx === activeIndex;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
              className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition-colors ${
                isActive ? "text-[var(--primary)]" : "text-[var(--muted)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-bottom-nav"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[var(--sky)]"
                />
              )}
              <IconComp
                className="h-4.5 w-4.5"
                strokeWidth={isActive ? 2.1 : 1.75}
              />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
