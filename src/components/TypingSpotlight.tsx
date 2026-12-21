"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Crown, Keyboard } from "lucide-react";
import { Language } from "@/data/mockContent";

export function TypingSpotlight({ lang }: { lang: Language }) {
  return (
    <section
      aria-labelledby="typing-spotlight-heading"
      className="py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl bg-[#0F2940] text-white p-6 sm:p-10 shadow-xl border border-[#1E3B57] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-[#38B6F2]">
              <Keyboard className="h-3.5 w-3.5" />
              <span>TCS &amp; NTA Exam-Grade Typing Simulator</span>
            </div>

            <h2
              id="typing-spotlight-heading"
              className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight"
            >
              {lang === "hi"
                ? "हिंदी & English Typing Speed Test — बिल्कुल असली परीक्षा जैसा"
                : "Practice Hindi & English Typing on Real Exam Interface"}
            </h2>

            <p className="text-sm text-white/80 leading-relaxed">
              {lang === "hi"
                ? "SSC CGL/CHSL, Railway NTPC, RPF, MP Police, UP Police और CPCT के लिए लाइव WPM, Accuracy %, Backspace नियम और Mistake Diff के साथ अभ्यास करें।"
                : "Prepare for SSC CGL/CHSL, Railway NTPC, RPF, MP Police, UP Police & CPCT with live WPM, Accuracy %, Backspace rules & mistake diff."}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#34D399]" />2 Free Demo
                Tests
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                Mangal / Inscript &amp; Kruti Dev Ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                Plans from ₹149/mo
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/typing-test"
              className="inline-flex items-center gap-2 rounded-full bg-[#38B6F2] hover:bg-[#5AC4F6] px-6 py-3 text-sm font-extrabold text-[#0F2940] transition-colors"
            >
              <span>Start Free Typing Test</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </Link>
            <Link
              href="/typing-test/plans"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-bold text-white transition-colors"
            >
              <Crown className="h-4 w-4 text-[#FACC15]" />
              <span>View Pro Plans</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
