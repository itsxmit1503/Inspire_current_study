"use client";

import React from "react";
import { MessageCircle, Send, Tv } from "lucide-react";
import { Language } from "@/data/mockContent";

interface FooterProps {
  lang: Language;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

const FOOTER_LINKS = [
  { href: "#today", label: "Today" },
  { href: "#monthly", label: "Monthly PDFs" },
  { href: "#ebooks", label: "E-Books" },
  { href: "#videos", label: "Videos" },
  { href: "#quiz", label: "Quiz" },
  { href: "#exams", label: "Exam Calendar" },
];

export function Footer({ lang, onNotify }: FooterProps) {
  const handleChannelClick = (channel: string) => {
    onNotify(
      `Preview mode: Official ${channel} channel link connects in live build.`,
      "info"
    );
  };

  return (
    <footer className="bg-[var(--surface)] text-[var(--ink)] mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[var(--hairline)] pb-6">
          {/* Brand Wordmark */}
          <div>
            <span className="text-base font-extrabold tracking-tight text-[var(--ink)]">
              Inspire Current Study
            </span>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {lang === "hi"
                ? "रोज़ पढ़ो, आगे बढ़ो · MPPSC, SSC CGL, Railway NTPC, MP Police"
                : "Read Daily, Move Ahead · MPPSC, SSC CGL, Railway NTPC, MP Police"}
            </p>
          </div>

          {/* Quick Anchor Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social Channel Links */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChannelClick("YouTube")}
              className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              <Tv className="h-3.5 w-3.5" strokeWidth={1.75} />
              YouTube
            </button>
            <button
              type="button"
              onClick={() => handleChannelClick("Telegram")}
              className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
              Telegram
            </button>
            <button
              type="button"
              onClick={() => handleChannelClick("WhatsApp")}
              className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              WhatsApp
            </button>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <p>© 2026 Inspire Current Study · Interactive Preview Prototype</p>
          <p className="text-[11px]">Preview Prototype · Built for Client Review</p>
        </div>
      </div>
    </footer>
  );
}
