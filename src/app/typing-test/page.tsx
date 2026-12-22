"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Crown,
  Download,
  FileText,
  Keyboard,
  Lock,
  RotateCcw,
  Search,
  Timer,
} from "lucide-react";
import {
  TYPING_EXAM_CATEGORIES,
  TYPING_PASSAGES,
  TypingExamCategory,
  TypingPassage,
} from "@/data/typingData";
import { evaluateMpAsiTyping } from "@/lib/mpAsiTyping";

type SubTab = "categories" | "results" | "arena";
type TimerOption = 60 | 300 | 600 | 900 | 1800 | 0;
type BackspaceMode = "allowed" | "disabled" | "current_word";

interface SavedResult {
  id: string;
  examCategory: string;
  passageTitle: string;
  language: "en" | "hi";
  durationSec: number;
  grossWpm: number;
  netWpm: number;
  accuracyPct: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  wrongKeystrokes: number;
  fullMistakes: number;
  halfMistakes: number;
  createdAt: string;
}

interface SubscriptionInfo {
  planTitle: string;
  status: "active" | "pending_upi" | "expired";
  expiresAt?: string;
}

const TIMER_OPTIONS: { label: string; seconds: TimerOption }[] = [
  { label: "1 Min Warm-Up", seconds: 60 },
  { label: "5 Min", seconds: 300 },
  { label: "10 Min", seconds: 600 },
  { label: "15 Min", seconds: 900 },
  { label: "30 Min (MP ASI)", seconds: 1800 },
  { label: "Practice Mode", seconds: 0 },
];

export default function TypingTestPage() {
  const [subTab, setSubTab] = useState<SubTab>("categories");
  const [searchExam, setSearchExam] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | TypingExamCategory
  >("All");
  const [langFilter, setLangFilter] = useState<"all" | "en" | "hi">("all");

  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(
    null
  );
  const [pastResults, setPastResults] = useState<SavedResult[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Active Arena State
  const [activePassage, setActivePassage] = useState<TypingPassage>(
    TYPING_PASSAGES[0]
  );
  const [durationSec, setDurationSec] = useState<TimerOption>(60);
  const [mpAsiMode, setMpAsiMode] = useState(false);
  const [highlightWord, setHighlightWord] = useState(true);
  const [backspaceMode, setBackspaceMode] =
    useState<BackspaceMode>("allowed");

  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meRes, bootRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/typing/bootstrap"),
        ]);
        if (!active) return;
        if (meRes.ok) {
          const me = (await meRes.json()) as { user: unknown };
          setIsLoggedIn(Boolean(me.user));
        }
        if (bootRes.ok) {
          const boot = (await bootRes.json()) as {
            subscription?: SubscriptionInfo | null;
            results?: SavedResult[];
          };
          if (boot.subscription) setSubscription(boot.subscription);
          if (boot.results) setPastResults(boot.results);
        }
      } catch {
        // Keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const hasActivePro = subscription?.status === "active";

  const filteredPassages = useMemo(() => {
    const q = searchExam.trim().toLowerCase();
    return TYPING_PASSAGES.filter((p) => {
      const catOk =
        selectedCategory === "All" || p.category === selectedCategory;
      const langOk = langFilter === "all" || p.language === langFilter;
      const searchOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && langOk && searchOk;
    });
  }, [searchExam, selectedCategory, langFilter]);

  const targetWords = useMemo(
    () => activePassage.text.split(" "),
    [activePassage.text]
  );
  const typedWords = useMemo(() => typed.split(" "), [typed]);
  const currentWordIndex = Math.max(0, typedWords.length - 1);

  const targetChars = useMemo(
    () => Array.from(activePassage.text),
    [activePassage.text]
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

  useEffect(() => {
    if (subTab === "arena" && activeWordRef.current) {
      activeWordRef.current.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [currentWordIndex, subTab]);

  const metrics = useMemo(() => {
    let correctKeys = 0;
    let wrongKeys = 0;
    for (let i = 0; i < typedChars.length; i++) {
      if (typedChars[i] === targetChars[i]) {
        correctKeys++;
      } else {
        wrongKeys++;
      }
    }

    const isMpAsi = mpAsiMode || activePassage.category === "MP ASI (ESB)";
    const mpAsiEval = evaluateMpAsiTyping(activePassage.text, typed, finished);

    let fullMistakes = 0;
    let halfMistakes = 0;
    let wordDiffs: {
      expected: string;
      actual: string;
      status: "correct" | "wrong" | "half";
      reason?: string;
    }[] = [];

    if (isMpAsi) {
      fullMistakes = mpAsiEval.fullMistakes;
      halfMistakes = mpAsiEval.halfMistakes;
      wordDiffs = mpAsiEval.wordDiffs;
    } else {
      const compareLen = finished
        ? Math.max(typedWords.filter(Boolean).length, 0)
        : Math.max(typedWords.length - 1, 0);

      for (let i = 0; i < compareLen; i++) {
        const exp = targetWords[i] ?? "";
        const act = typedWords[i] ?? "";
        if (act === exp) {
          wordDiffs.push({ expected: exp, actual: act, status: "correct" });
        } else if (
          act.toLowerCase() === exp.toLowerCase() ||
          Math.abs(act.length - exp.length) <= 1
        ) {
          halfMistakes++;
          wordDiffs.push({ expected: exp, actual: act, status: "half" });
        } else {
          fullMistakes++;
          wordDiffs.push({ expected: exp, actual: act, status: "wrong" });
        }
      }
    }

    const mins = Math.max(elapsedSec / 60, 1 / 60);
    const totalKeys = typedChars.length;
    const grossWpm = totalKeys === 0 ? 0 : Math.round(totalKeys / 5 / mins);
    const netWpm =
      totalKeys === 0
        ? 0
        : Math.max(0, Math.round((totalKeys / 5 - (fullMistakes + halfMistakes * 0.5)) / mins));
    const accuracyPct =
      totalKeys === 0
        ? 100
        : Math.max(0, Math.round((correctKeys / totalKeys) * 100));

    return {
      isMpAsi,
      totalKeystrokes: totalKeys,
      correctKeystrokes: correctKeys,
      wrongKeystrokes: wrongKeys,
      fullMistakes,
      halfMistakes,
      totalWords: mpAsiEval.totalWordsInPassage,
      officialErrorPercent: mpAsiEval.officialErrorPercent,
      marksEstimatePerPara: mpAsiEval.marksEstimatePerPara,
      marksEstimateTotal: mpAsiEval.marksEstimateTotal,
      qualifiedEstimate: mpAsiEval.qualifiedEstimate,
      grossWpm,
      netWpm,
      accuracyPct,
      wordDiffs,
    };
  }, [typedChars, targetChars, typedWords, targetWords, elapsedSec, finished, mpAsiMode, activePassage.category, activePassage.text, typed]);

  // Save result when test completes if logged in
  const savedFlagRef = useRef(false);
  useEffect(() => {
    if (!finished) {
      savedFlagRef.current = false;
      return;
    }
    if (savedFlagRef.current || !isLoggedIn || metrics.totalKeystrokes === 0) {
      return;
    }
    savedFlagRef.current = true;
    (async () => {
      try {
        const res = await fetch("/api/typing/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examCategory: activePassage.category,
            passageTitle: activePassage.title,
            language: activePassage.language,
            durationSec: Math.max(1, elapsedSec),
            grossWpm: metrics.grossWpm,
            netWpm: metrics.netWpm,
            accuracyPct: metrics.accuracyPct,
            totalKeystrokes: metrics.totalKeystrokes,
            correctKeystrokes: metrics.correctKeystrokes,
            wrongKeystrokes: metrics.wrongKeystrokes,
            fullMistakes: metrics.fullMistakes,
            halfMistakes: metrics.halfMistakes,
          }),
        });
        if (res.ok) {
          const bootRes = await fetch("/api/typing/bootstrap");
          if (bootRes.ok) {
            const boot = (await bootRes.json()) as { results?: SavedResult[] };
            if (boot.results) setPastResults(boot.results);
          }
        }
      } catch {
        // Ignore save error
      }
    })();
  }, [finished, isLoggedIn, activePassage, elapsedSec, metrics]);

  const startPassage = (passage: TypingPassage) => {
    setActivePassage(passage);
    if (passage.category === "MP ASI (ESB)") {
      setMpAsiMode(true);
      setDurationSec((prev) => (prev === 60 || prev === 1800 ? prev : 1800));
    }
    setTyped("");
    setStartedAt(null);
    setElapsedSec(0);
    setFinished(false);
    setSubTab("arena");
    setTimeout(() => inputRef.current?.focus(), 40);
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
    if (e.key === "Backspace" || e.key === "Delete") {
      if (backspaceMode === "disabled") {
        e.preventDefault();
      } else if (backspaceMode === "current_word" && typed.endsWith(" ")) {
        e.preventDefault();
      }
    }
  };

  const handleDownloadCurrentPassage = () => {
    const blob = new Blob(
      [`${activePassage.title}\n\n${activePassage.text}\n`],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activePassage.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const remainingSec =
    durationSec === 0 ? elapsedSec : Math.max(0, durationSec - elapsedSec);
  const minsPart = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const secsPart = String(remainingSec % 60).padStart(2, "0");

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      {/* Main Header */}
      <header className="bg-[var(--sky)] text-white shadow-xs">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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

        {/* Typing Module Sub-Nav Bar */}
        <div className="bg-[#0A69A6] border-t border-white/15">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setSubTab("categories")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  subTab === "categories" || subTab === "arena"
                    ? "bg-white text-[#0B7FC7]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
                All Exam Categories
              </button>

              <button
                type="button"
                onClick={() => setSubTab("results")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  subTab === "results"
                    ? "bg-white text-[#0B7FC7]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Test Result
              </button>

              <a
                href="/resources/hindi-english-typing.pdf"
                download
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-xs font-bold text-white whitespace-nowrap transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Download Passage PDF
              </a>
            </div>

            <Link
              href="/typing-test/plans"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] hover:bg-[#EAB308] px-4 py-1.5 text-xs font-extrabold text-[#0F2940] shadow-xs whitespace-nowrap transition-colors"
            >
              <Crown className="h-3.5 w-3.5" />
              {hasActivePro ? "Typing Pro Active" : "Buy Test / Plans"}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 space-y-6">
        {/* TAB 1: ALL EXAM CATEGORIES HUB */}
        {subTab === "categories" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                  Exam-Grade Typing Practice Hub
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                  TCS &amp; NTA interface · 2 Free Demo Tests unlocked · Full
                  exam sets with Typing Pro
                </p>
              </div>

              <div className="flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 w-full md:w-72 sky-shadow">
                <Search className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  type="search"
                  value={searchExam}
                  onChange={(e) => setSearchExam(e.target.value)}
                  placeholder="Search exam by name..."
                  className="w-full bg-transparent px-2.5 text-xs sm:text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            {/* Category & Language Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {(["All", ...TYPING_EXAM_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? "bg-[var(--sky)] text-white btn-primary-tactile"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sky)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 text-xs font-bold">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "en", label: "English" },
                    { id: "hi", label: "Hindi (हिंदी)" },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLangFilter(l.id)}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      langFilter === l.id
                        ? "bg-[var(--primary)] text-white"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Passages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPassages.map((p) => {
                const locked = !p.isFreeDemo && !hasActivePro;
                return (
                  <article
                    key={p.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sky-shadow hover:border-[var(--sky)] transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--primary)]">
                          {p.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            p.isFreeDemo
                              ? "bg-[var(--success-bg)] text-[var(--success)]"
                              : hasActivePro
                                ? "bg-[var(--surface-soft)] text-[var(--primary)]"
                                : "bg-[var(--amber-bg)] text-[var(--amber)]"
                          }`}
                        >
                          {p.isFreeDemo
                            ? "FREE DEMO"
                            : hasActivePro
                              ? "PRO UNLOCKED"
                              : "PRO PLAN"}
                        </span>
                      </div>

                      <h2 className="mt-3 font-hindi text-base font-extrabold text-[var(--ink)] leading-snug">
                        {p.title}
                      </h2>
                      <p className="mt-2 font-hindi text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
                        {p.text}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--muted)] tabular-nums">
                        {p.language === "hi" ? "Hindi" : "English"} · Target{" "}
                        {p.targetWpm} WPM
                      </span>

                      {locked ? (
                        <Link
                          href="/typing-test/plans"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--amber)] px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          <Lock className="h-3 w-3" />
                          Unlock Pro
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startPassage(p)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-1.5 text-xs font-bold text-white btn-primary-tactile"
                        >
                          Start Test →
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: TEST RESULT HISTORY & ACCURACY CHART */}
        {subTab === "results" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[var(--ink)]">
                  Your Typing Test History
                </h1>
                <p className="text-xs text-[var(--muted)]">
                  Track your WPM and accuracy progress across exam sessions.
                </p>
              </div>
              {!hasActivePro && (
                <Link
                  href="/typing-test/plans"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white btn-primary-tactile"
                >
                  <Crown className="h-3.5 w-3.5" />
                  Upgrade to Typing Pro
                </Link>
              )}
            </div>

            {!isLoggedIn ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow">
                <p className="text-sm font-bold text-[var(--ink)]">
                  Sign in on the Home page to save and view your past typing
                  test history.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white"
                >
                  Go to Home &amp; Sign In
                </Link>
              </div>
            ) : pastResults.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow">
                <p className="text-sm font-semibold text-[var(--muted)]">
                  No saved typing tests yet. Complete a test to see your stats
                  here!
                </p>
              </div>
            ) : (
              <>
                {/* Accuracy & WPM Bar Chart */}
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sky-shadow">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-4">
                    Recent Accuracy % &amp; Net WPM
                  </h2>
                  <div className="flex items-end gap-3 h-36 overflow-x-auto pb-2">
                    {pastResults
                      .slice(0, 10)
                      .reverse()
                      .map((r) => (
                        <div
                          key={r.id}
                          className="flex flex-col items-center gap-1 min-w-[52px]"
                        >
                          <span className="text-[10px] font-bold tabular-nums text-[var(--primary)]">
                            {r.netWpm}w
                          </span>
                          <div className="w-8 h-24 rounded-t-lg bg-[var(--surface-soft)] flex items-end overflow-hidden">
                            <div
                              className="w-full bg-[var(--sky)] rounded-t-lg"
                              style={{ height: `${r.accuracyPct}%` }}
                              title={`${r.accuracyPct}% accuracy`}
                            />
                          </div>
                          <span className="text-[10px] font-semibold tabular-nums text-[var(--muted)]">
                            {r.accuracyPct}%
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* History Table */}
                <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] sky-shadow">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[var(--sky)] text-white">
                        <th className="px-4 py-3 font-bold">Exam / Passage</th>
                        <th className="px-4 py-3 font-bold">Net WPM</th>
                        <th className="px-4 py-3 font-bold">Accuracy</th>
                        <th className="px-4 py-3 font-bold">Mistakes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {pastResults.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 font-semibold">
                            <div>{r.passageTitle}</div>
                            <div className="text-[11px] text-[var(--muted)]">
                              {r.examCategory} ·{" "}
                              {new Date(r.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-extrabold tabular-nums text-[var(--primary)]">
                            {r.netWpm} WPM
                          </td>
                          <td className="px-4 py-3 font-bold tabular-nums text-[var(--success)]">
                            {r.accuracyPct}%
                          </td>
                          <td className="px-4 py-3 tabular-nums text-[var(--muted)]">
                            {r.fullMistakes} Full · {r.halfMistakes} Half
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: EXAM-GRADE TYPING ARENA */}
        {subTab === "arena" && (
          <div className="space-y-5">
            {/* Presets & Rules Bar */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {TIMER_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setDurationSec(opt.seconds);
                      startPassage(activePassage);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                      durationSec === opt.seconds
                        ? "bg-[var(--sky)] text-white"
                        : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMpAsiMode((p) => !p)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                    metrics.isMpAsi
                      ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  MP ASI (ESB) Rules: {metrics.isMpAsi ? "ON" : "OFF"}
                </button>

                <button
                  type="button"
                  onClick={() => setHighlightWord((p) => !p)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                    highlightWord
                      ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  Highlight Word: {highlightWord ? "ON" : "OFF"}
                </button>

                <select
                  aria-label="Backspace rule"
                  value={backspaceMode}
                  onChange={(e) =>
                    setBackspaceMode(e.target.value as BackspaceMode)
                  }
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]"
                >
                  <option value="allowed">Backspace: Allowed</option>
                  <option value="current_word">
                    Backspace: Current Word Only
                  </option>
                  <option value="disabled">Backspace: Disabled (Exam)</option>
                </select>
              </div>
            </div>

            {metrics.isMpAsi && (
              <div className="rounded-xl border border-[var(--sky)]/50 bg-[var(--surface-soft)] px-4 py-3 text-xs text-[var(--ink)] space-y-1">
                <p className="font-extrabold text-[var(--primary)]">
                  MP ASI (ESB) Official Formula Active
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  2 Paragraphs (600 words each · 30 min/para · 100 marks total / 50 per para · Min qualifying 30 marks · Optional two 1-min warm-ups).
                  Full Mistake (1.0): omitted, extra, wrong, transposed, or mangled word.
                  Half Mistake (0.5): spacing errors &amp; matra swaps (में↔मैं, की↔कि, ओर↔और, है↔हैं) — capped at 1.0/word.
                </p>
              </div>
            )}

            {activePassage.language === "hi" && (
              <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2 text-xs font-semibold text-[var(--primary)]">
                Hindi Keyboard Tip: Use your system&apos;s Hindi keyboard
                (Mangal / Inscript or Remington / Kruti Dev / Google Input) for
                Hindi mode.
              </p>
            )}

            {/* Live Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
                <p className="text-[11px] font-bold uppercase text-[var(--muted)] flex items-center gap-1">
                  <Timer className="h-3.5 w-3.5 text-[var(--primary)]" />
                  {durationSec === 0 ? "Elapsed" : "Time Left"}
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums">
                  {minsPart}:{secsPart}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
                <p className="text-[11px] font-bold uppercase text-[var(--muted)]">
                  Net WPM
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--primary)]">
                  {metrics.netWpm}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
                <p className="text-[11px] font-bold uppercase text-[var(--muted)]">
                  Accuracy
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--success)]">
                  {metrics.accuracyPct}%
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow">
                <p className="text-[11px] font-bold uppercase text-[var(--muted)]">
                  Keystrokes (C / W)
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums">
                  <span className="text-[var(--success)]">
                    {metrics.correctKeystrokes}
                  </span>
                  <span className="text-[var(--muted)] mx-1">/</span>
                  <span className="text-[var(--danger)]">
                    {metrics.wrongKeystrokes}
                  </span>
                </p>
              </div>
            </div>

            {/* Auto-Scrolling Passage Box */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sky-shadow space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <span className="text-xs font-extrabold text-[var(--primary)]">
                  {activePassage.title}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCurrentPassage}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)]"
                  >
                    <FileText className="h-3 w-3" />
                    Save .txt
                  </button>
                  <button
                    type="button"
                    onClick={() => startPassage(activePassage)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Restart
                  </button>
                </div>
              </div>

              <div className="max-h-48 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-hindi text-base sm:text-lg leading-[1.9] select-none">
                {targetWords.map((word, wIdx) => {
                  const isCurrent = wIdx === currentWordIndex;
                  const typedWord = typedWords[wIdx];
                  const isTypedPast = wIdx < currentWordIndex;
                  let wordCls = "text-[var(--muted)]";
                  if (isTypedPast) {
                    wordCls =
                      typedWord === word
                        ? "text-[var(--success)]"
                        : "text-[var(--danger)] underline";
                  } else if (isCurrent && highlightWord) {
                    wordCls =
                      "bg-[var(--surface-soft)] text-[var(--ink)] font-bold px-1 rounded";
                  }
                  return (
                    <React.Fragment key={wIdx}>
                      <span
                        ref={isCurrent ? activeWordRef : undefined}
                        className={wordCls}
                      >
                        {word}
                      </span>{" "}
                    </React.Fragment>
                  );
                })}
              </div>

              <textarea
                ref={inputRef}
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
                  activePassage.language === "hi"
                    ? "यहाँ टाइप करना शुरू करें..."
                    : "Start typing the passage above..."
                }
                className="w-full font-hindi rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-base text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none"
              />
            </div>

            {/* Exam Result Report + Side-by-Side Mistake Diff */}
            {finished && (
              <div className="rounded-2xl border-2 border-[var(--sky)] bg-[var(--surface)] p-6 space-y-5 sky-shadow">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div className="flex items-center gap-2.5">
                    <Award className="h-6 w-6 text-[var(--primary)]" />
                    <h2 className="text-xl font-extrabold text-[var(--ink)]">
                      Exam Result Report
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startPassage(activePassage)}
                      className="rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white btn-primary-tactile"
                    >
                      Retake Test
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubTab("categories")}
                      className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
                    >
                      All Exams
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-center">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                      Gross WPM
                    </p>
                    <p className="text-xl font-extrabold tabular-nums">
                      {metrics.grossWpm}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                      Net WPM
                    </p>
                    <p className="text-xl font-extrabold tabular-nums text-[var(--primary)]">
                      {metrics.netWpm}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                      Accuracy
                    </p>
                    <p className="text-xl font-extrabold tabular-nums text-[var(--success)]">
                      {metrics.accuracyPct}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                      Keystrokes
                    </p>
                    <p className="text-xl font-extrabold tabular-nums">
                      {metrics.totalKeystrokes}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                      Full Mistakes
                    </p>
                    <p className="text-xl font-extrabold tabular-nums text-[var(--danger)]">
                      {metrics.fullMistakes}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                      Half Mistakes
                    </p>
                    <p className="text-xl font-extrabold tabular-nums text-[var(--amber)]">
                      {metrics.halfMistakes}
                    </p>
                  </div>
                </div>

                {metrics.isMpAsi && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center rounded-xl border border-[var(--sky)]/40 bg-[var(--surface-soft)]/60 p-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                        Total Words
                      </p>
                      <p className="text-lg font-extrabold tabular-nums text-[var(--ink)]">
                        {metrics.totalWords}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                        Official Error %
                      </p>
                      <p className="text-lg font-extrabold tabular-nums text-[var(--danger)]">
                        {metrics.officialErrorPercent}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                        Marks Estimate (Para)
                      </p>
                      <p className="text-lg font-extrabold tabular-nums text-[var(--primary)]">
                        {metrics.marksEstimatePerPara} / 50
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[var(--muted)]">
                        2-Para Total (Min 30)
                      </p>
                      <p
                        className={`text-lg font-extrabold tabular-nums ${
                          metrics.qualifiedEstimate
                            ? "text-[var(--success)]"
                            : "text-[var(--danger)]"
                        }`}
                      >
                        {metrics.marksEstimateTotal} / 100
                      </p>
                    </div>
                  </div>
                )}

                {/* Side-by-Side Mistake Diff View */}
                {metrics.wordDiffs.some((d) => d.status !== "correct") && (
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2">
                      Mistake Comparison (Expected vs. Typed)
                    </h3>
                    <div className="max-h-48 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex flex-wrap gap-2 text-xs font-hindi">
                      {metrics.wordDiffs
                        .filter((d) => d.status !== "correct")
                        .map((d, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-bg)] px-2.5 py-1"
                          >
                            <span className="font-bold text-[var(--success)]">
                              {d.expected}
                            </span>
                            <span className="text-[var(--muted)]">→</span>
                            <span className="font-bold text-[var(--danger)] line-through">
                              {d.actual || "(skipped)"}
                            </span>
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
