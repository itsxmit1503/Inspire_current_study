"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  Keyboard,
  RotateCcw,
  Timer,
} from "lucide-react";

type TypingLang = "en" | "hi";
type TimerOption = 60 | 180 | 300 | 600 | 0; // 0 = Practice Mode (no timer)

const PASSAGES: Record<TypingLang, { title: string; text: string }[]> = {
  en: [
    {
      title: "Indian Constitution & Governance (MP Police / SSC)",
      text: "The Constitution of India is the supreme law of the nation, laying down the framework that defines fundamental political principles, establishes the structure and powers of government institutions, and sets out fundamental rights and duties of citizens. Regular practice with accuracy builds speed for competitive typing tests.",
    },
    {
      title: "Indian Railways & National Infrastructure (RRB NTPC)",
      text: "Indian Railways operates one of the largest rail networks in the world, connecting major cities, industrial hubs, and rural districts across the country. Modern signaling systems, dedicated freight corridors, and high speed passenger trains are transforming public transport and regional economic growth.",
    },
  ],
  hi: [
    {
      title: "प्रतियोगी परीक्षा एवं सामान्य ज्ञान अभ्यास (MP Police / UP Police)",
      text: "सफलता निरंतर अभ्यास और अनुशासन से मिलती है। सरकारी परीक्षाओं की टाइपिंग परीक्षा में गति के साथ सटीकता सबसे महत्वपूर्ण होती है। प्रतिदिन शुद्ध हिंदी शब्दों का अभ्यास करने से आत्मविश्वास बढ़ता है और त्रुटियां कम होती हैं।",
    },
    {
      title: "भारतीय संविधान और समसामयिक घटनाएं (SSC / Railway)",
      text: "भारत का संविधान प्रत्येक नागरिक को समानता, स्वतंत्रता और न्याय का अधिकार प्रदान करता है। किसी भी प्रतियोगी परीक्षा में सफलता के लिए नियमित अध्ययन, समय प्रबंधन और सकारात्मक दृष्टिकोण अत्यंत आवश्यक है।",
    },
  ],
};

const TIMER_OPTIONS: { label: string; seconds: TimerOption }[] = [
  { label: "1 Min", seconds: 60 },
  { label: "3 Min", seconds: 180 },
  { label: "5 Min", seconds: 300 },
  { label: "10 Min", seconds: 600 },
  { label: "Practice Mode", seconds: 0 },
];

export default function TypingTestPage() {
  const [lang, setLang] = useState<TypingLang>("en");
  const [passageIdx, setPassageIdx] = useState(0);
  const [durationSec, setDurationSec] = useState<TimerOption>(60);
  const [allowBackspace, setAllowBackspace] = useState(true);

  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const passageList = PASSAGES[lang];
  const currentPassage = passageList[passageIdx % passageList.length];
  const targetChars = useMemo(
    () => Array.from(currentPassage.text),
    [currentPassage.text]
  );
  const typedChars = useMemo(() => Array.from(typed), [typed]);

  useEffect(() => {
    if (!startedAt || finished) return;
    const interval = setInterval(() => {
      const nextElapsed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(nextElapsed);
      if (durationSec > 0 && nextElapsed >= durationSec) {
        setFinished(true);
      }
    }, 250);
    return () => clearInterval(interval);
  }, [startedAt, finished, durationSec]);

  const { correctCount, errorCount, grossWpm, netWpm, accuracyPct } =
    useMemo(() => {
      let correct = 0;
      let errors = 0;
      for (let i = 0; i < typedChars.length; i++) {
        if (typedChars[i] === targetChars[i]) {
          correct++;
        } else {
          errors++;
        }
      }
      const mins = Math.max(elapsedSec / 60, 1 / 60);
      const gross = Math.round(typedChars.length / 5 / mins);
      const net = Math.max(
        0,
        Math.round((typedChars.length / 5 - errors) / mins)
      );
      const acc =
        typedChars.length === 0
          ? 100
          : Math.max(0, Math.round((correct / typedChars.length) * 100));

      return {
        correctCount: correct,
        errorCount: errors,
        grossWpm: typedChars.length === 0 ? 0 : gross,
        netWpm: typedChars.length === 0 ? 0 : net,
        accuracyPct: acc,
      };
    }, [typedChars, targetChars, elapsedSec]);

  const resetTest = (nextLang?: TypingLang, nextIdx?: number) => {
    if (nextLang) setLang(nextLang);
    if (typeof nextIdx === "number") setPassageIdx(nextIdx);
    setTyped("");
    setStartedAt(null);
    setElapsedSec(0);
    setFinished(false);
    setTimeout(() => inputRef.current?.focus(), 30);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (finished) return;
    const val = e.target.value;
    if (!startedAt && val.length > 0) {
      setStartedAt(Date.now());
    }
    setTyped(val);
    if (Array.from(val).length >= targetChars.length) {
      setFinished(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!allowBackspace && (e.key === "Backspace" || e.key === "Delete")) {
      e.preventDefault();
    }
  };

  const remainingSec =
    durationSec === 0 ? elapsedSec : Math.max(0, durationSec - elapsedSec);
  const minsPart = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const secsPart = String(remainingSec % 60).padStart(2, "0");

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      {/* Header */}
      <header className="bg-[var(--sky)] text-white shadow-xs">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-white px-3.5 py-1 shadow-xs"
          >
            <span className="text-sm sm:text-base font-extrabold tracking-tight">
              <span className="text-[#E53935]">Inspire</span>{" "}
              <span className="text-[#111827]">Current</span>{" "}
              <span className="text-[#1B7A2C]">Study</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Title + Direct PDF Download CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
              <Keyboard className="h-4 w-4" strokeWidth={2} />
              <span>Bilingual Typing Practice &amp; Speed Test</span>
            </div>
            <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
              हिंदी &amp; English Typing Speed Test
            </h1>
          </div>

          <a
            href="/resources/hindi-english-typing.pdf"
            download
            className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-2 text-xs font-bold text-white btn-primary-tactile shrink-0 self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2} />
            Download हिन्दी English Typing.pdf
          </a>
        </div>

        {/* Controls Bar */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sky-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* Language Toggle */}
            <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => resetTest("en", 0)}
                className={`rounded-full px-3.5 py-1 transition-colors ${
                  lang === "en"
                    ? "bg-[var(--primary)] text-white"
                    : "text-[var(--muted)]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => resetTest("hi", 0)}
                className={`rounded-full px-3.5 py-1 transition-colors ${
                  lang === "hi"
                    ? "bg-[var(--primary)] text-white"
                    : "text-[var(--muted)]"
                }`}
              >
                Hindi (हिंदी)
              </button>
            </div>

            {/* Timer Modes */}
            <div className="flex flex-wrap items-center gap-1.5">
              {TIMER_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setDurationSec(opt.seconds);
                    resetTest();
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                    durationSec === opt.seconds
                      ? "bg-[var(--sky)] text-white"
                      : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Backspace Toggle */}
          <button
            type="button"
            onClick={() => setAllowBackspace((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors self-start lg:self-auto ${
              allowBackspace
                ? "border-[var(--success)] bg-[var(--success-bg)] text-[var(--success)]"
                : "border-[var(--danger)] bg-[var(--danger-bg)] text-[var(--danger)]"
            }`}
          >
            <span>
              Backspace: {allowBackspace ? "Allowed" : "Disabled (Exam Rule)"}
            </span>
          </button>
        </div>

        {lang === "hi" && (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--primary)]">
            Tip: Use your system&apos;s Hindi keyboard (Mangal/Inscript or Google
            Input) for Hindi mode.
          </p>
        )}

        {/* Live Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
            <p className="text-[11px] font-bold uppercase text-[var(--muted)] flex items-center gap-1">
              <Timer className="h-3.5 w-3.5 text-[var(--primary)]" />
              {durationSec === 0 ? "Elapsed" : "Time Left"}
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--ink)]">
              {minsPart}:{secsPart}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
            <p className="text-[11px] font-bold uppercase text-[var(--muted)]">
              Net WPM
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--primary)]">
              {netWpm}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
            <p className="text-[11px] font-bold uppercase text-[var(--muted)]">
              Accuracy
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--success)]">
              {accuracyPct}%
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
            <p className="text-[11px] font-bold uppercase text-[var(--muted)]">
              Correct / Wrong
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">
              <span className="text-[var(--success)]">{correctCount}</span>
              <span className="text-[var(--muted)] mx-1">/</span>
              <span className="text-[var(--danger)]">{errorCount}</span>
            </p>
          </div>
        </div>

        {/* Passage Display with Live Character Highlighting */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 sky-shadow space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <span className="text-xs font-extrabold text-[var(--primary)]">
              {currentPassage.title}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  resetTest(lang, (passageIdx + 1) % passageList.length)
                }
                className="text-xs font-bold text-[var(--primary)] hover:underline"
              >
                Next Passage →
              </button>
              <button
                type="button"
                onClick={() => resetTest()}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>

          <div
            aria-label="Reference passage"
            className="font-hindi text-base sm:text-lg leading-[1.9] select-none rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
          >
            {targetChars.map((ch, idx) => {
              let cls = "text-[var(--muted)]";
              if (idx < typedChars.length) {
                cls =
                  typedChars[idx] === ch
                    ? "text-[var(--success)] bg-[var(--success-bg)]"
                    : "text-[var(--danger)] bg-[var(--danger-bg)] underline";
              } else if (idx === typedChars.length) {
                cls =
                  "text-[var(--ink)] bg-[var(--surface-soft)] border-b-2 border-[var(--primary)]";
              }
              return (
                <span key={idx} className={cls}>
                  {ch}
                </span>
              );
            })}
          </div>

          <div>
            <label htmlFor="typing-input" className="sr-only">
              Type the passage above
            </label>
            <textarea
              ref={inputRef}
              id="typing-input"
              rows={4}
              value={typed}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              disabled={finished}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              placeholder={
                lang === "hi"
                  ? "यहाँ टाइप करना शुरू करें..."
                  : "Start typing the passage above..."
              }
              className="w-full font-hindi rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--sky)] focus:outline-none"
            />
          </div>
        </div>

        {/* Result Card */}
        {finished && (
          <div className="rounded-2xl border-2 border-[var(--sky)] bg-[var(--surface)] p-6 sm:p-8 text-center sky-shadow space-y-5">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-soft)] text-[var(--primary)]">
              <Award className="h-7 w-7" strokeWidth={1.75} />
            </div>
            <h2 className="text-2xl font-extrabold text-[var(--ink)]">
              Typing Test Complete!
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <p className="text-[11px] font-bold text-[var(--muted)]">
                  Gross WPM
                </p>
                <p className="text-xl font-extrabold tabular-nums">{grossWpm}</p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <p className="text-[11px] font-bold text-[var(--muted)]">
                  Net WPM
                </p>
                <p className="text-xl font-extrabold tabular-nums text-[var(--primary)]">
                  {netWpm}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <p className="text-[11px] font-bold text-[var(--muted)]">
                  Accuracy
                </p>
                <p className="text-xl font-extrabold tabular-nums text-[var(--success)]">
                  {accuracyPct}%
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <p className="text-[11px] font-bold text-[var(--muted)]">
                  Total Errors
                </p>
                <p className="text-xl font-extrabold tabular-nums text-[var(--danger)]">
                  {errorCount}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => resetTest()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-5 py-2.5 text-xs font-bold text-white btn-primary-tactile"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retake Test
              </button>
              <button
                type="button"
                onClick={() =>
                  resetTest(lang, (passageIdx + 1) % passageList.length)
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-5 py-2.5 text-xs font-bold text-[var(--ink)]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                Next Passage
              </button>
              <a
                href="/resources/hindi-english-typing.pdf"
                download
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)] px-5 py-2.5 text-xs font-bold text-[var(--primary)] hover:bg-[var(--surface-soft)]"
              >
                <Download className="h-3.5 w-3.5" />
                Download हिन्दी English Typing.pdf
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
