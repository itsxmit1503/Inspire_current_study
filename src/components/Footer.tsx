"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { Language, SiteSettingsData } from "@/data/mockContent";
import {
  InstagramIcon,
  TelegramIcon,
  YouTubeIcon,
} from "@/components/SocialPlatformIcon";
import { BottomDisclaimerTicker } from "@/components/BottomDisclaimerTicker";

interface FooterProps {
  lang: Language;
  settings: SiteSettingsData;
}

const emptySubscribe = () => () => {};

export function Footer({ lang, settings }: FooterProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <footer className="mt-auto print:hidden">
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
                href={mounted ? `mailto:${settings.email}` : "/contact"}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white/95 hover:underline min-h-[16px]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>{mounted ? settings.email : lang === "hi" ? "सहायता ईमेल" : "Support Email"}</span>
              </a>
            </div>

            {/* Quick, Exam & Policy Links */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs font-semibold text-white/95">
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
                  PDFs &amp; PPTX
                </Link>
                <Link href="/#ebooks" className="hover:underline">
                  E-Books
                </Link>
                <Link href="/typing-test" className="hover:underline">
                  Typing Test
                </Link>
                <Link href="/#exams" className="hover:underline">
                  Exam Calendar
                </Link>
              </nav>

              <nav aria-label="Platform & policies" className="flex flex-col gap-2">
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
                <Link href="/refund-policy" className="hover:underline">
                  Refund Policy
                </Link>
                <Link href="/disclaimer" className="hover:underline">
                  Disclaimer
                </Link>
              </nav>

              <nav aria-label="Exams preparation" className="flex flex-col gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/75">
                  Exams Preparation
                </span>
                <Link href="/exams?tag=Bank" className="hover:underline">
                  Banking &amp; Insurance
                </Link>
                <Link href="/exams?tag=SSC" className="hover:underline">
                  SSC
                </Link>
                <Link href="/exams?tag=Railways" className="hover:underline">
                  Railways
                </Link>
                <Link href="/exams?tag=Teaching" className="hover:underline">
                  Teaching
                </Link>
                <Link
                  href="/typing-test?category=CAPF%20%2F%20BSF%20HCM"
                  className="hover:underline"
                >
                  Defence
                </Link>
                <Link href="/exams?tag=Engineering" className="hover:underline">
                  Engineering
                </Link>
                <Link href="/current-affairs" className="hover:underline">
                  UPSC
                </Link>
              </nav>

              <nav aria-label="Government exams" className="flex flex-col gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/75">
                  Govt Exams
                </span>
                <Link href="/exams?tag=Bank" className="hover:underline">
                  Bank Exams
                </Link>
                <Link
                  href="/typing-test?category=SSC%20CGL%2FCHSL"
                  className="hover:underline"
                >
                  SSC Exams
                </Link>
                <Link
                  href="/typing-test?category=Railway%20NTPC"
                  className="hover:underline"
                >
                  Railway Exams
                </Link>
              </nav>
            </div>

            {/* Official Social Channels with Platform Logos */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#0F2940] hover:bg-white/90 px-3.5 py-1.5 text-xs font-bold shadow-xs transition-colors"
              >
                <YouTubeIcon className="h-4 w-4 text-[#FF0000]" />
                <span>YouTube</span>
              </a>
              <a
                href={
                  settings.instagramUrl ||
                  "https://www.instagram.com/inspire_current_study01/"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#0F2940] hover:bg-white/90 px-3.5 py-1.5 text-xs font-bold shadow-xs transition-colors"
              >
                <InstagramIcon className="h-4 w-4 text-[#E1306C]" />
                <span>Instagram</span>
              </a>
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#0F2940] hover:bg-white/90 px-3.5 py-1.5 text-xs font-bold shadow-xs transition-colors"
              >
                <TelegramIcon className="h-4 w-4 text-[#0088CC]" />
                <span>Telegram</span>
              </a>
              {settings.whatsappChannelUrl && (
                <a
                  href={settings.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white text-[#0F2940] hover:bg-white/90 px-3.5 py-1.5 text-xs font-bold shadow-xs transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#16A34A]" />
                  <span>WhatsApp</span>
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

      <BottomDisclaimerTicker lang={lang} settings={settings} />
    </footer>
  );
}
