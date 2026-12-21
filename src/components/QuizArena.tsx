"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Language, QuizQuestion } from "@/data/mockContent";

interface QuizArenaProps {
  lang: Language;
  questions: QuizQuestion[];
}

export function QuizArena({ lang, questions }: QuizArenaProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const total = questions.length;
  const currentQ = questions[currentIndex] ?? questions[0];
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
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - accuracyPct / 100);

  return (
    <section id="quiz" aria-labelledby="quiz-heading" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <h2
            id="quiz-heading"
            className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
          >
            {lang === "hi" ? "आज की Daily Quiz" : "Today's Daily Quiz"}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {lang === "hi"
              ? "तुरंत उत्तर जांचें और अपनी तैयारी परखें (Keys 1–4 supported)"
              : "Check answers instantly and test your prep (Keys 1–4 supported)"}
          </p>
        </div>

        <div className="mt-7 mx-auto max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] sky-shadow overflow-hidden">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)] bg-[var(--surface-soft)]/60">
            <span className="text-xs font-extrabold text-[var(--ink)] tabular-nums">
              Question {isFinished ? total : currentIndex + 1} of {total}
            </span>
            <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-3 py-0.5 text-xs font-bold text-[var(--primary)] tabular-nums">
              Score: {score} / {total}
            </span>
          </div>

          {/* Animated Progress Bar */}
          <div className="h-1.5 w-full bg-[var(--surface-soft)]">
            <motion.div
              className="h-full bg-[var(--sky)]"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {!isFinished ? (
            <div className="p-5 sm:p-7">
              <span className="inline-block rounded-full bg-[var(--surface-soft)] px-3 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                {currentQ.topicTag}
              </span>
              <h3 className="mt-3 font-hindi text-lg sm:text-xl font-bold text-[var(--ink)] leading-snug">
                {lang === "hi" ? currentQ.questionHi : currentQ.questionEn}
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
                    <motion.button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      whileTap={!isAnswered ? { scale: 0.99 } : undefined}
                      animate={
                        isAnswered && isSelected
                          ? { scale: [1, 1.015, 1] }
                          : undefined
                      }
                      transition={{ type: "spring", stiffness: 450, damping: 26 }}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${btnClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="h-6 w-6 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[11px] font-bold tabular-nums text-[var(--muted)]">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-semibold leading-snug">
                          {lang === "hi" ? opt.hi : opt.en}
                        </span>
                      </div>

                      {isAnswered && isCorrect && (
                        <motion.span
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 420, damping: 20 }}
                        >
                          <CheckCircle2
                            className="h-5 w-5 shrink-0 text-[var(--success)]"
                            strokeWidth={2}
                          />
                        </motion.span>
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <motion.span
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 420, damping: 20 }}
                        >
                          <XCircle
                            className="h-5 w-5 shrink-0 text-[var(--danger)]"
                            strokeWidth={2}
                          />
                        </motion.span>
                      )}
                    </motion.button>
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
                  <p className="font-hindi text-xs sm:text-sm text-[var(--ink)] leading-[1.7] bg-[var(--surface-soft)] border-l-[3px] border-l-[var(--primary)] rounded-r-xl px-3.5 py-2.5">
                    {lang === "hi"
                      ? currentQ.explanationHi
                      : currentQ.explanationEn}
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={handleNext}
                    className="group shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-5 py-2.5 text-xs font-bold text-white btn-primary-tactile transition-colors"
                  >
                    {currentIndex + 1 >= total ? "परिणाम देखें" : "Next"}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={2}
                    />
                  </motion.button>
                </motion.div>
              )}
            </div>
          ) : (
            /* Final Result Card with Crisp Score Ring */
            <div className="p-7 sm:p-9 text-center">
              <div className="relative mx-auto h-28 w-28 flex items-center justify-center">
                <svg
                  className="h-28 w-28 -rotate-90"
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--surface-soft)"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-extrabold text-[var(--ink)] tabular-nums">
                    {accuracyPct}%
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] tabular-nums">
                    {score}/{total}
                  </span>
                </div>
              </div>

              <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-[var(--ink)] tabular-nums">
                आपका स्कोर: {score} / {total}
              </h3>
              <p className="mt-2 font-hindi text-sm text-[var(--muted)] max-w-md mx-auto leading-relaxed">
                {score >= 4
                  ? "शानदार प्रदर्शन! रोज़ इसी तरह अभ्यास जारी रखें।"
                  : "अच्छा प्रयास! आज की करेंट अफेयर्स एक बार फिर दोहराएं।"}
              </p>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleRetry}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-6 py-2.5 text-xs font-bold text-white btn-primary-tactile transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                Retry Quiz
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
