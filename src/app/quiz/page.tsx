"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, Timer, XCircle } from "lucide-react";
import { DAILY_QUIZ, QuizQuestion } from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";

export default function DailyQuizPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>(DAILY_QUIZ);
  const [lang, setLang] = useState<"hi" | "en">("hi");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as { quiz?: QuizQuestion[] };
        if (data.quiz?.length) setQuestions(data.quiz);
      } catch {
        // Keep static fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (completed) return;
    const id = setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [completed]);

  const currentQ = questions[currentIndex];
  const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, "0");
  const secs = String(secondsElapsed % 60).padStart(2, "0");

  const handleSelectOption = (idx: number) => {
    if (selectedIdx !== null || !currentQ) return;
    setSelectedIdx(idx);
    setAnsweredCount((c) => c + 1);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedIdx(null);
    } else {
      setCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedIdx(null);
    setScore(0);
    setAnsweredCount(0);
    setSecondsElapsed(0);
    setCompleted(false);
  };

  return (
    <InnerPageShell title="Daily Quiz" backHref="/" backLabel="Home">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold">
              {lang === "hi" ? "दैनिक अभ्यास क्विज़ (MCQ)" : "Daily Practice Quiz (MCQ)"}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              {lang === "hi"
                ? "SSC, Railway, MPPSC व पुलिस परीक्षाओं के लिए त्वरित टेस्ट"
                : "Bilingual MCQs with instant explanations & timer"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-extrabold tabular-nums">
              <Timer className="h-3.5 w-3.5 text-[var(--primary)]" />
              {mins}:{secs}
            </span>
            <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-extrabold text-[var(--primary)] tabular-nums">
              Score: {score}/{answeredCount || questions.length}
            </span>
            <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`rounded-full px-2.5 py-1 ${
                  lang === "hi" ? "bg-[var(--primary)] text-white" : "text-[var(--muted)]"
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-2.5 py-1 ${
                  lang === "en" ? "bg-[var(--primary)] text-white" : "text-[var(--muted)]"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {completed ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-4 sky-shadow">
            <h2 className="text-2xl font-extrabold text-[var(--primary)]">
              Quiz Complete!
            </h2>
            <p className="text-lg font-extrabold tabular-nums">
              Your Score: {score} / {questions.length} ({Math.round((score / Math.max(questions.length, 1)) * 100)}%)
            </p>
            <p className="text-xs text-[var(--muted)]">
              Time Taken: {mins}:{secs}
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-bold text-white btn-primary-tactile"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </button>
          </div>
        ) : currentQ ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-5 sky-shadow">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-[var(--primary)]">
                {currentQ.topicTag}
              </span>
              <span className="text-[var(--muted)] tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>

            <h2 className="font-hindi text-lg sm:text-xl font-extrabold text-[var(--ink)] leading-snug">
              {lang === "hi" ? currentQ.questionHi : currentQ.questionEn}
            </h2>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedIdx === idx;
                const isCorrect = currentQ.correctIndex === idx;
                const showResult = selectedIdx !== null;
                let cls =
                  "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--sky)]";
                if (showResult) {
                  if (isCorrect) {
                    cls =
                      "border-[var(--success)] bg-[var(--success-bg)] text-[var(--success)] font-bold";
                  } else if (isSelected) {
                    cls =
                      "border-[var(--danger)] bg-[var(--danger-bg)] text-[var(--danger)] font-bold";
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={showResult}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-hindi transition-colors ${cls}`}
                  >
                    <span>
                      <strong className="mr-2">{["A", "B", "C", "D"][idx]}.</strong>
                      {lang === "hi" ? opt.hi : opt.en}
                    </span>
                    {showResult && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 text-[var(--success)] shrink-0" />
                    )}
                    {showResult && isSelected && !isCorrect && (
                      <XCircle className="h-4 w-4 text-[var(--danger)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedIdx !== null && (
              <div className="rounded-xl border border-[var(--sky)]/40 bg-[var(--surface-soft)] p-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
                  Explanation
                </p>
                <p className="font-hindi text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                  {lang === "hi" ? currentQ.explanationHi : currentQ.explanationEn}
                </p>
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {currentIndex + 1 < questions.length
                      ? "Next Question →"
                      : "Finish Quiz"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </InnerPageShell>
  );
}
