"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { DAILY_QUIZ, Language } from "@/data/mockContent";

interface QuizArenaProps {
  lang: Language;
}

export function QuizArena({ lang }: QuizArenaProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const total = DAILY_QUIZ.length;
  const currentQ = DAILY_QUIZ[currentIndex];
  const isAnswered = selectedOption !== null;

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (isAnswered || isFinished) return;
      setSelectedOption(idx);
      if (idx === currentQ.correctIndex) {
        setScore((prev) => prev + 1);
      }
    },
    [isAnswered, isFinished, currentQ.correctIndex]
  );

  const handleNext = useCallback(() => {
    if (!isAnswered) return;
    if (currentIndex + 1 >= total) {
      setIsFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  }, [isAnswered, currentIndex, total]);

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setIsFinished(false);
  };

  // Keyboard shortcuts: 1-4 to select option, Enter to advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!isFinished && !isAnswered) {
        if (["1", "2", "3", "4"].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx < currentQ.options.length) {
            handleSelectOption(idx);
          }
        }
      } else if (!isFinished && isAnswered && e.key === "Enter") {
        handleNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isFinished,
    isAnswered,
    currentQ.options.length,
    handleSelectOption,
    handleNext,
  ]);

  const progressPct = isFinished
    ? 100
    : ((currentIndex + (isAnswered ? 1 : 0)) / total) * 100;

  const accuracyPct = Math.round((score / total) * 100);

  return (
    <section
      id="quiz"
      aria-labelledby="daily-quiz-heading"
      className="border-b border-[var(--hairline)] bg-[var(--bg)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              Focused Exam Mode
            </p>
            <h2
              id="daily-quiz-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
            >
              {lang === "hi"
                ? "आज की Daily Quiz (MCQ)"
                : "Interactive Daily Quiz"}
            </h2>
          </div>
          <p className="text-xs font-medium text-[var(--muted)]">
            {lang === "hi"
              ? "कीबोर्ड शॉर्टकट: उत्तर चुनने के लिए 1–4 दबाएं"
              : "Tip: Press keys 1–4 to answer"}
          </p>
        </div>

        {/* Single Focused Quiz Card */}
        <div className="mt-6 mx-auto max-w-3xl border border-[var(--hairline)] bg-[var(--surface)]">
          {/* Top Bar: Counter, Score Pill, Animated Progress Bar */}
          <div className="border-b border-[var(--hairline)] px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="tabular-nums text-sm font-extrabold text-[var(--ink)]">
                {String(isFinished ? total : currentIndex + 1).padStart(2, "0")}{" "}
                / {String(total).padStart(2, "0")}
              </span>
              {!isFinished && (
                <span className="border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                  {currentQ.topicTag}
                </span>
              )}
            </div>

            <span className="border border-[var(--hairline)] bg-[var(--soft-wash)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[var(--accent)]">
              Score: {score} / {total}
            </span>
          </div>

          {/* Animated Progress Bar */}
          <div className="h-1 w-full bg-[var(--hairline)] overflow-hidden">
            <motion.div
              className="h-full bg-[var(--accent)]"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {!isFinished ? (
            <div className="p-5 sm:p-7">
              <h3 className="font-hindi text-lg sm:text-xl font-bold text-[var(--ink)] leading-snug">
                {lang === "hi" ? currentQ.questionHi : currentQ.questionEn}
              </h3>
              {lang === "hi" && (
                <p className="mt-1 text-xs font-medium text-[var(--muted)]">
                  {currentQ.questionEn}
                </p>
              )}

              {/* Options */}
              <div className="mt-5 space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQ.correctIndex;

                  let optionStyle =
                    "border-[var(--hairline)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]";
                  if (isAnswered) {
                    if (isCorrect) {
                      optionStyle =
                        "border-[var(--success)] bg-[var(--success-wash)] text-[var(--ink)]";
                    } else if (isSelected && !isCorrect) {
                      optionStyle =
                        "border-[var(--danger)] bg-[var(--danger-wash)] text-[var(--ink)]";
                    } else {
                      optionStyle =
                        "border-[var(--hairline)] bg-[var(--bg)] text-[var(--muted)] opacity-70";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full flex items-center justify-between gap-3 border px-4 py-3 text-left transition-colors ${optionStyle}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="tabular-nums h-6 w-6 shrink-0 flex items-center justify-center border border-[var(--hairline)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)]">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-semibold leading-snug">
                          {lang === "hi" ? opt.hi : opt.en}
                        </span>
                      </div>

                      {isAnswered && isCorrect && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[var(--success)]"
                          strokeWidth={2}
                        />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle
                          className="h-4 w-4 shrink-0 text-[var(--danger)]"
                          strokeWidth={2}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation + Next Button */}
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-5 border-t border-[var(--hairline)] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed border-l-2 border-[var(--accent)] pl-3">
                    {lang === "hi"
                      ? currentQ.explanationHi
                      : currentQ.explanationEn}
                  </p>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="shrink-0 inline-flex items-center justify-center gap-2 bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
                  >
                    {currentIndex + 1 >= total
                      ? lang === "hi"
                        ? "परिणाम देखें"
                        : "Finish Quiz"
                      : lang === "hi"
                        ? "Next Question"
                        : "Next Question"}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            /* Final Score Summary Screen */
            <div className="p-6 sm:p-8 text-center">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center border border-[var(--accent)] bg-[var(--soft-wash)] text-[var(--accent)]">
                <Award className="h-6 w-6" strokeWidth={1.75} />
              </div>

              <h3 className="mt-4 text-2xl font-extrabold text-[var(--ink)] tabular-nums">
                {score} / {total} ({accuracyPct}% Accuracy)
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)] max-w-md mx-auto">
                {score >= 4
                  ? lang === "hi"
                    ? "शानदार प्रदर्शन! आपकी तैयारी सही दिशा में है — रोज़ इसी तरह अभ्यास जारी रखें।"
                    : "Excellent work! Your daily revision is on track. Keep practicing consistently."
                  : lang === "hi"
                    ? "अच्छा प्रयास! आज की करेंट अफेयर्स और नोट्स एक बार फिर दोहराएं।"
                    : "Good attempt! Review today's current affairs notes and try again."}
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-6 inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Retry Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
