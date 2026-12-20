"use client";

import React from "react";
import { MessageCircle, Send, Tv } from "lucide-react";
import { Language } from "@/data/mockContent";

interface FooterProps {
  lang: Language;
}

export function Footer({ lang }: FooterProps) {
  return (
    <footer className="mt-auto">
      {/* Subtle Top Gradient Border */}
      <div
        className="h-1 w-full bg-gradient-to-r from-[#8FD3F8] via-[#0B7FC7] to-[#8FD3F8]"
        aria-hidden="true"
      />

      <div className="bg-[var(--sky)] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-white/25 pb-7">
            {/* Brand */}
            <div className="max-w-sm">
              <p className="text-lg font-extrabold tracking-tight">
                Inspire Current Study
              </p>
              <p className="mt-1 font-hindi text-xs text-white/90 leading-relaxed">
                {lang === "hi"
                  ? "रोज़ पढ़ो, आगे बढ़ो · MPPSC, SSC CGL, Railway NTPC और MP Police परीक्षाओं के लिए विश्वसनीय तैयारी मंच।"
                  : "Read Daily, Move Ahead · Trusted preparation portal for MPPSC, SSC CGL, Railway NTPC & MP Police."}
              </p>
            </div>

            {/* Quick Links */}
            <nav
              aria-label="Footer quick links"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/95"
            >
              <a href="#today" className="hover:underline">
                Current Affairs
              </a>
              <a href="#monthly" className="hover:underline">
                Monthly PDF
              </a>
              <a href="#ebooks" className="hover:underline">
                E-Books
              </a>
              <a href="#videos" className="hover:underline">
                Videos
              </a>
              <a href="#quiz" className="hover:underline">
                Quiz
              </a>
              <a href="#exams" className="hover:underline">
                Exam Calendar
              </a>
            </nav>

            {/* Socials */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#join"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <Tv className="h-3.5 w-3.5" strokeWidth={1.75} />
                YouTube
              </a>
              <a
                href="#join"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                Telegram
              </a>
              <a
                href="#join"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                WhatsApp Channel
              </a>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/90">
            <p>© 2026 Inspire Current Study · All Rights Reserved</p>
            <p className="text-[11px] text-white/85">Preview Prototype</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
