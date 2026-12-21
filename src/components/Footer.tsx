"use client";

import React from "react";
import Link from "next/link";
import { Camera, Mail, MessageCircle, Send, Tv } from "lucide-react";
import { Language, SiteSettingsData } from "@/data/mockContent";

interface FooterProps {
  lang: Language;
  settings: SiteSettingsData;
}

export function Footer({ lang, settings }: FooterProps) {
  return (
    <footer className="mt-auto">
      <div
        className="h-1 w-full bg-gradient-to-r from-[#8FD3F8] via-[#0B7FC7] to-[#8FD3F8]"
        aria-hidden="true"
      />

      <div className="bg-[var(--sky)] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 border-b border-white/25 pb-7">
            {/* Color-Coded Brand Pill */}
            <div className="max-w-sm">
              <Link
                href="/"
                className="inline-flex items-center rounded-full bg-white px-4 py-1.5 shadow-xs"
              >
                <span className="text-base font-extrabold tracking-tight">
                  <span className="text-[#E53935]">Inspire</span>{" "}
                  <span className="text-[#111827]">Current</span>{" "}
                  <span className="text-[#1B7A2C]">Study</span>
                </span>
              </Link>
              <p className="mt-2.5 font-hindi text-xs text-white/95 leading-relaxed">
                {lang === "hi"
                  ? "रोज़ पढ़ो, आगे बढ़ो · MPPSC, MP Police (SI, ASI, Constable), UP Police, Railways (NTPC, ALP, Technician) और SSC के लिए विश्वसनीय तैयारी मंच।"
                  : "Read Daily, Move Ahead · Trusted preparation portal for MPPSC, MP Police, UP Police, Railways & SSC."}
              </p>
              <a
                href={`mailto:${settings.email}`}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white/95 hover:underline"
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{settings.email}</span>
              </a>
            </div>

            {/* Quick & Policy Links */}
            <div className="grid grid-cols-2 gap-8 text-xs font-semibold text-white/95">
              <nav aria-label="Study sections" className="flex flex-col gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/75">
                  Study
                </span>
                <Link href="/#today" className="hover:underline">
                  Current Affairs
                </Link>
                <Link href="/#community" className="hover:underline">
                  Community Feed
                </Link>
                <Link href="/#monthly" className="hover:underline">
                  Monthly PDFs
                </Link>
                <Link href="/#ebooks" className="hover:underline">
                  E-Books
                </Link>
                <Link href="/#exams" className="hover:underline">
                  Exam Calendar
                </Link>
              </nav>

              <nav aria-label="Legal & info" className="flex flex-col gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/75">
                  Platform
                </span>
                <Link href="/about" className="hover:underline">
                  About Us
                </Link>
                <Link href="/contact" className="hover:underline">
                  Contact Us
                </Link>
                <Link href="/privacy-policy" className="hover:underline">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="hover:underline">
                  Terms &amp; Conditions
                </Link>
                <Link href="/disclaimer" className="hover:underline">
                  Disclaimer
                </Link>
              </nav>
            </div>

            {/* Official Social Channels */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <Tv className="h-3.5 w-3.5" strokeWidth={1.75} />
                YouTube
              </a>
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                Telegram
              </a>
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                >
                  <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Instagram
                </a>
              )}
              {settings.whatsappChannelUrl && (
                <a
                  href={settings.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                  WhatsApp Channel
                </a>
              )}
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/90">
            <p>© 2026 Inspire Current Study · All Rights Reserved</p>
            <p className="text-[11px] text-white/85">One Step to Success...</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
