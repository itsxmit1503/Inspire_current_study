"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, User } from "lucide-react";
import { useGlobalLang } from "@/lib/useGlobalLang";
import { BottomDisclaimerTicker } from "@/components/BottomDisclaimerTicker";

interface InnerPageShellProps {
  title?: string;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
}

export function InnerPageShell({
  title,
  backHref = "/",
  backLabel = "Home",
  children,
}: InnerPageShellProps) {
  const [lang, toggleLang] = useGlobalLang();
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <header className="bg-[var(--sky)] text-white shadow-xs sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{backLabel}</span>
            </Link>
            {title && (
              <span className="hidden sm:inline text-xs font-extrabold uppercase tracking-wider text-white/90 truncate">
                {title}
              </span>
            )}
          </div>

          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-white px-3.5 py-1 shadow-xs shrink-0"
          >
            <span className="text-xs sm:text-sm font-extrabold tracking-tight">
              <span className="text-[#E53935]">Inspire</span>{" "}
              <span className="text-[#111827]">Current</span>{" "}
              <span className="text-[#1B7A2C]">Study</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between Hindi and English"
              className="inline-flex items-center rounded-full border border-white/30 bg-white/15 hover:bg-white/25 px-2.5 py-1.5 text-xs font-extrabold tracking-tight text-white transition-colors"
            >
              <span className={lang === "hi" ? "text-white" : "text-white/60"}>
                हिं
              </span>
              <span className="mx-1 text-white/40">|</span>
              <span className={lang === "en" ? "text-white" : "text-white/60"}>
                EN
              </span>
            </button>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white transition-colors shrink-0"
            >
              <User className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-10">
        {children}
      </main>

      <footer className="bg-[var(--sky)] text-white py-5 text-center text-xs">
        <div className="mx-auto max-w-6xl px-4 flex flex-wrap items-center justify-center gap-4">
          <span>© 2026 Inspire Current Study</span>
          <Link href="/about" className="hover:underline">About</Link>
          <Link href="/contact" className="hover:underline">Contact</Link>
          <Link href="/privacy-policy" className="hover:underline">Privacy</Link>
          <Link href="/terms" className="hover:underline">Terms</Link>
          <Link href="/refund-policy" className="hover:underline">Refund Policy</Link>
        </div>
      </footer>

      <BottomDisclaimerTicker lang={lang} />
    </div>
  );
}
