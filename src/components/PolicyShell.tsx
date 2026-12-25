"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useGlobalLang } from "@/lib/useGlobalLang";
import { BottomDisclaimerTicker } from "@/components/BottomDisclaimerTicker";

interface PolicyShellProps {
  title: string;
  titleHi?: string;
  subtitle?: string;
  subtitleHi?: string;
  children: React.ReactNode;
}

export function PolicyShell({
  title,
  titleHi,
  subtitle,
  subtitleHi,
  children,
}: PolicyShellProps) {
  const [lang, toggleLang] = useGlobalLang();
  const isHi = lang === "hi";
  const resolvedTitle = isHi && titleHi ? titleHi : title;
  const resolvedSubtitle = isHi && subtitleHi ? subtitleHi : subtitle;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <header className="bg-[var(--sky)] text-white shadow-xs">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 shadow-xs shrink-0"
          >
            <span className="text-sm sm:text-base font-extrabold tracking-tight">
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
              <span className={isHi ? "text-white" : "text-white/60"}>
                हिं
              </span>
              <span className="mx-1 text-white/40">|</span>
              <span className={!isHi ? "text-white" : "text-white/60"}>
                EN
              </span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-xs font-bold text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{isHi ? "होम पर वापस" : "Back to Home"}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 sky-shadow">
          <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            {resolvedTitle}
          </h1>
          {resolvedSubtitle && (
            <p className="mt-2 font-hindi text-sm text-[var(--muted)]">
              {resolvedSubtitle}
            </p>
          )}
          <div className="mt-6 space-y-4 font-hindi text-sm leading-relaxed text-[var(--ink)] border-t border-[var(--border)] pt-6">
            {children}
          </div>
        </div>
      </main>

      <footer className="bg-[var(--sky)] text-white py-5 text-center text-xs">
        <p>© 2026 Inspire Current Study · Inspirecurrentstudy01@gmail.com</p>
      </footer>

      <BottomDisclaimerTicker lang={lang} />
    </div>
  );
}
