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
import { DAILY_QUIZ } from "@/data/mockContent";

export function QuizArena() {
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

      if (!isFinished && !isAnswered && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < currentQ.options.length) handleSelectOption(idx);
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
    <section id="quiz" aria-labelledby="quiz-heading" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <h2
            id="quiz-heading"
            className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
          >
            आज की Daily Quiz
          </h2>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            तुरंत उत्तर जांचें और अपनी तैयारी परखें
          </p>
        </div>

        <div className="mt-7 mx-auto max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm overflow-hidden">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)] bg-[var(--surface-soft)]/50">
            <span className="text-xs font-extrabold text-[var(--ink)] tabular-nums">
              Question {isFinished ? total : currentIndex + 1} of {total}
            </span>
            <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-3 py-0.5 text-xs font-bold text-[var(--primary)] tabular-nums">
              Score: {score} / {total}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full bg-[var(--surface-soft)]">
            <motion.div
              className="h-full bg-[var(--sky)]"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {!isFinished ? (
            <div className="p-5 sm:p-7">
              <span className="inline-block rounded-full bg-[var(--surface-soft)] px-3 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                {currentQ.topicTag}
              </span>
              <h3 className="mt-3 font-hindi text-lg sm:text-xl font-bold text-[var(--ink)] leading-snug">
                {currentQ.questionHi}
              </h3>

              <div className="mt-5 space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQ.correctIndex;

                  let btnClass =
                    "border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)] hover:bg-[var(--surface-soft)]";
                  if (isAnswered) {
                    if (isCorrect) {
                      btnClass =
                        "border-[var(--success)] bg-[var(--success-bg)] text-[var(--ink)]";
                    } else if (isSelected && !isCorrect) {
                      btnClass =
                        "border-[var(--danger)] bg-[var(--danger-bg)] text-[var(--ink)]";
                    } else {
                      btnClass =
                        "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] opacity-75";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${btnClass}`}
                    >
                      <span className="text-sm font-semibold leading-snug">
                        {opt.hi}
                      </span>

                      {isAnswered && isCorrect && (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-[var(--success)]"
                          strokeWidth={2}
                        />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle
                          className="h-5 w-5 shrink-0 text-[var(--danger)]"
                          strokeWidth={2}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-5 pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed bg-[var(--surface-soft)] rounded-xl px-3.5 py-2.5">
                    {currentQ.explanationHi}
                  </p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-5 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    {currentIndex + 1 >= total ? "परिणाम देखें" : "Next"}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            <div className="p-7 sm:p-9 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-soft)] text-[var(--primary)]">
                <Award className="h-7 w-7" strokeWidth={1.75} />
              </div>

              <h3 className="mt-4 text-2xl font-extrabold text-[var(--ink)] tabular-nums">
                आपका स्कोर: {score} / {total} ({accuracyPct}%)
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)] max-w-md mx-auto">
                {score >= 4
                  ? "शानदार प्रदर्शन! रोज़ इसी तरह अभ्यास जारी रखें।"
                  : "अच्छा प्रयास! आज की करेंट अफेयर्स एक बार फिर दोहराएं।"}
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-6 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                Retry Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
