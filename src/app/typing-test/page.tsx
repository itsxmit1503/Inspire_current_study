"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  Crown,
  Download,
  EyeOff,
  FileText,
  Keyboard,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Timer,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  TYPING_CATEGORY_RULES,
  TYPING_EXAM_CATEGORIES,
  TYPING_PASSAGES,
  TypingExamCategory,
  TypingPassage,
} from "@/data/typingData";
import {
  evaluateMpAsiTyping,
  normalizeTypingWord,
} from "@/lib/mpAsiTyping";
import { normalizeDocxText } from "@/lib/validators";
import { useGlobalLang } from "@/lib/useGlobalLang";

type SubTab = "categories" | "setup" | "results" | "arena";
type TimerOption = 60 | 120 | 180 | 300 | 600 | 900 | 1800 | 0;
type BackspaceMode = "allowed" | "disabled" | "current_word";
type SetupLangMode = "en" | "hi-unicode" | "hi-krutidev";
type ExamRulePresetId = "most" | "ssc" | "raj_hc" | "rpsc" | "cpct_mpasi";

const SETUP_DURATIONS: { label: string; seconds: TimerOption }[] = [
  { label: "2 Min", seconds: 120 },
  { label: "3 Min", seconds: 180 },
  { label: "5 Min", seconds: 300 },
  { label: "10 Min", seconds: 600 },
  { label: "15 Min", seconds: 900 },
  { label: "30 Min", seconds: 1800 },
];

const EXAM_RULE_PRESETS: {
  id: ExamRulePresetId;
  label: string;
  backspace: BackspaceMode;
  mpAsi: boolean;
  backspaceText: string;
  errorMethod: string;
  skippedRule: string;
}[] = [
  {
    id: "most",
    label: "Most Exams",
    backspace: "allowed",
    mpAsi: false,
    backspaceText: "Allowed (Full editing permitted)",
    errorMethod: "1 Word = 5 Key Strokes + Space-separated word accuracy",
    skippedRule: "Skipped or omitted words are counted as Full Mistakes (1.0)",
  },
  {
    id: "ssc",
    label: "SSC / Steno",
    backspace: "allowed",
    mpAsi: false,
    backspaceText: "Allowed (Standard TCS / SSC interface)",
    errorMethod: "Full + Half Mistakes (5%–7% error relaxation by category)",
    skippedRule: "Omitted/extra words count as Full Mistakes; spacing/case as Half",
  },
  {
    id: "raj_hc",
    label: "Raj. High Court LDC",
    backspace: "disabled",
    mpAsi: false,
    backspaceText: "Disabled (No Backspace / Delete during test)",
    errorMethod: "Strict keystroke & word accuracy evaluation",
    skippedRule: "Skipped words cannot be revisited and count as Full Mistakes",
  },
  {
    id: "rpsc",
    label: "RPSC / IA",
    backspace: "current_word",
    mpAsi: false,
    backspaceText: "Current Word Only (Locked once Space is pressed)",
    errorMethod: "Space-separated word speed & accuracy",
    skippedRule: "Words skipped after pressing space are locked as mistakes",
  },
  {
    id: "cpct_mpasi",
    label: "CPCT / MP ASI",
    backspace: "allowed",
    mpAsi: true,
    backspaceText: "Allowed (Official ESB / CPCT skill test mode)",
    errorMethod: "Official Formula: Full (1.0) + Half (0.5 matra/spacing) mistakes",
    skippedRule: "Omitted, transposed, or mangled words count as Full Mistakes (1.0)",
  },
];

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

function TypingTestContent() {
  const searchParams = useSearchParams();
  const catParam = searchParams.get("category");
  const initialCategory: "All" | TypingExamCategory =
    catParam && (TYPING_EXAM_CATEGORIES as readonly string[]).includes(catParam)
      ? (catParam as TypingExamCategory)
      : "All";

  const [subTab, setSubTab] = useState<SubTab>("categories");
  const [searchExam, setSearchExam] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | TypingExamCategory
  >(initialCategory);
  const [langFilter, setLangFilter] = useState<"all" | "en" | "hi">("all");

  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(
    null
  );
  const [pastResults, setPastResults] = useState<SavedResult[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [candidateName, setCandidateName] = useState("Guest Candidate");
  const [passages, setPassages] = useState<TypingPassage[]>(TYPING_PASSAGES);

  // Active Arena State
  const [activePassage, setActivePassage] = useState<TypingPassage>(
    TYPING_PASSAGES[0]
  );
  const [durationSec, setDurationSec] = useState<TimerOption>(60);
  const [lang] = useGlobalLang();
  const [mpAsiMode, setMpAsiMode] = useState(false);
  const [highlightWord, setHighlightWord] = useState(true);
  const [paperMode, setPaperMode] = useState(false);
  const [backspaceMode, setBackspaceMode] =
    useState<BackspaceMode>("allowed");

  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);
  const [completedAt, setCompletedAt] = useState<Date | null>(null);

  // Upload Custom Text Modal State
  const [customTitle, setCustomTitle] = useState("");
  const [customLang, setCustomLang] = useState<"en" | "hi">("en");
  const [customText, setCustomText] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [shareCopied, setShareCopied] = useState(false);

  // Font Size Preference (14px - 28px, default 18px)
  const [typingFontSize, setTypingFontSize] = useState<number>(18);

  // Pre-Test Setup & Preview State
  const [setupLang, setSetupLang] = useState<SetupLangMode>("en");
  const [setupDuration, setSetupDuration] = useState<TimerOption>(600);
  const [setupSelectedId, setSetupSelectedId] = useState<string>(
    TYPING_PASSAGES[0].id
  );
  const [setupRulePreset, setSetupRulePreset] =
    useState<ExamRulePresetId>("most");

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const passageContainerRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);
  const submitDialogRef = useRef<HTMLDialogElement>(null);
  const uploadDialogRef = useRef<HTMLDialogElement>(null);
  const customIdRef = useRef(0);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("ics_typing_font_size");
        if (saved) {
          const parsed = Number(saved);
          if (!Number.isNaN(parsed) && parsed >= 14 && parsed <= 28) {
            setTypingFontSize(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const updateTypingFontSize = (next: number) => {
    const clamped = Math.min(28, Math.max(14, next));
    setTypingFontSize(clamped);
    try {
      localStorage.setItem("ics_typing_font_size", String(clamped));
    } catch {
      // Ignore storage errors
    }
  };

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
          const me = (await meRes.json()) as {
            user: { name?: string; email?: string } | null;
          };
          setIsLoggedIn(Boolean(me.user));
          if (me.user) {
            setCandidateName(me.user.name || me.user.email || "Candidate");
          }
        }
        if (bootRes.ok) {
          const boot = (await bootRes.json()) as {
            subscription?: SubscriptionInfo | null;
            results?: SavedResult[];
            passages?: TypingPassage[];
          };
          if (boot.subscription) setSubscription(boot.subscription);
          if (boot.results) setPastResults(boot.results);
          if (boot.passages && boot.passages.length > 0) {
            setPassages(boot.passages);
          }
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

  const setupTargetLang = setupLang === "en" ? "en" : "hi";
  const setupPassages = useMemo(
    () => passages.filter((p) => p.language === setupTargetLang),
    [passages, setupTargetLang]
  );
  const setupSelectedPassage = useMemo(
    () =>
      setupPassages.find((p) => p.id === setupSelectedId) ||
      setupPassages[0] ||
      passages[0],
    [setupPassages, setupSelectedId, passages]
  );
  const setupPreviewStats = useMemo(() => {
    const text = setupSelectedPassage?.text || "";
    const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean) : [];
    const totalChars = Array.from(text).length;
    const charsNoSpaces = Array.from(text.replace(/\s+/g, "")).length;
    const avgWordLen =
      words.length === 0 ? "0.0" : (charsNoSpaces / words.length).toFixed(1);
    return {
      totalChars,
      totalWords: words.length,
      avgWordLen,
    };
  }, [setupSelectedPassage]);
  const activeRulePreset = useMemo(
    () =>
      EXAM_RULE_PRESETS.find((r) => r.id === setupRulePreset) ||
      EXAM_RULE_PRESETS[0],
    [setupRulePreset]
  );

  const filteredPassages = useMemo(() => {
    const q = searchExam.trim().toLowerCase();
    return passages.filter((p) => {
      const catOk =
        selectedCategory === "All" || p.category === selectedCategory;
      const langOk = langFilter === "all" || p.language === langFilter;
      const searchOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && langOk && searchOk;
    });
  }, [passages, searchExam, selectedCategory, langFilter]);

  const targetWords = useMemo(
    () =>
      activePassage.text
        .trim()
        .split(/\s+/)
        .map(normalizeTypingWord)
        .filter(Boolean),
    [activePassage.text]
  );
  const typedWords = useMemo(() => {
    const trimmed = typed.trim();
    return trimmed
      ? trimmed.split(/\s+/).map(normalizeTypingWord).filter(Boolean)
      : [];
  }, [typed]);
  const hasTrailingSpace = /\s$/.test(typed);
  const completedWordCount = hasTrailingSpace
    ? typedWords.length
    : Math.max(0, typedWords.length - 1);
  const currentWordIndex = completedWordCount;

  const targetChars = useMemo(
    () => Array.from(normalizeTypingWord(activePassage.text)),
    [activePassage.text]
  );
  const typedChars = useMemo(
    () => Array.from(normalizeTypingWord(typed)),
    [typed]
  );

  useEffect(() => {
    if (!startedAt || finished) return;
    const interval = setInterval(() => {
      const nextElapsed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(nextElapsed);
      if (durationSec > 0 && nextElapsed >= durationSec) {
        setCompletedAt(new Date());
        setFinished(true);
      }
    }, 250);
    return () => clearInterval(interval);
  }, [startedAt, finished, durationSec]);

  useEffect(() => {
    const container = passageContainerRef.current;
    const wordEl = activeWordRef.current;
    if (subTab === "arena" && container && wordEl) {
      const targetTop =
        wordEl.offsetTop - container.clientHeight / 2 + wordEl.offsetHeight / 2;
      container.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    }
  }, [currentWordIndex, subTab]);

  const metrics = useMemo(() => {
    // Word-aligned keystroke accuracy so an extra space or 1-char offset never shifts the rest of the passage
    let correctKeys = 0;
    let wrongKeys = 0;
    const keyEvalLen = finished ? typedWords.length : completedWordCount;
    for (let w = 0; w < keyEvalLen; w++) {
      const expChars = Array.from(targetWords[w] ?? "");
      const actChars = Array.from(typedWords[w] ?? "");
      const maxLen = Math.max(expChars.length, actChars.length);
      for (let c = 0; c < maxLen; c++) {
        if (actChars[c] !== undefined && actChars[c] === expChars[c]) {
          correctKeys++;
        } else {
          wrongKeys++;
        }
      }
      if (w < keyEvalLen - 1 || hasTrailingSpace) {
        correctKeys++;
      }
    }
    // For the active word currently being typed (not yet space-terminated), count matching prefix chars
    if (!finished && !hasTrailingSpace && typedWords.length > completedWordCount) {
      const expActive = Array.from(targetWords[completedWordCount] ?? "");
      const actActive = Array.from(typedWords[completedWordCount] ?? "");
      for (let c = 0; c < actActive.length; c++) {
        if (actActive[c] === expActive[c]) {
          correctKeys++;
        } else {
          wrongKeys++;
        }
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
      const compareLen = finished ? typedWords.length : completedWordCount;

      for (let i = 0; i < compareLen; i++) {
        const exp = targetWords[i] ?? "";
        const act = typedWords[i] ?? "";
        if (act === exp) {
          wordDiffs.push({ expected: exp, actual: act, status: "correct" });
        } else if (
          act.toLowerCase() === exp.toLowerCase() ||
          Math.abs(Array.from(act).length - Array.from(exp).length) <= 1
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
    const hours = Math.max(elapsedSec / 3600, 1 / 3600);
    const totalKeys = typedChars.length;
    const evaluatedKeys = correctKeys + wrongKeys;
    const effectiveErrors = fullMistakes + halfMistakes * 0.5;
    const errorHits = Math.round(effectiveErrors * 5);
    const netStrokes = Math.max(0, totalKeys - errorHits);
    const grossWpm = totalKeys === 0 ? 0 : Math.round(totalKeys / 5 / mins);
    const netWpm =
      totalKeys === 0 ? 0 : Math.max(0, Math.round(netStrokes / 5 / mins));
    const netDph = totalKeys === 0 ? 0 : Math.round(netStrokes / hours);
    const method1AccuracyPct =
      totalKeys === 0
        ? 100
        : Math.max(0, Math.round((netStrokes / totalKeys) * 1000) / 10);
    const accuracyPct =
      evaluatedKeys === 0
        ? 100
        : Math.max(0, Math.round((correctKeys / evaluatedKeys) * 100));

    // Method 2: Space-Separated Words (State Govt / RPSC Rule)
    const typedWordList = typed.trim() ? typed.trim().split(/\s+/).filter(Boolean) : [];
    const totalTypedWords = typedWordList.length;
    const rightTypedWords = wordDiffs.filter((d) => d.status === "correct").length;
    const wordGrossWpm =
      totalTypedWords === 0 ? 0 : Math.round(totalTypedWords / mins);
    const wordNetWpm =
      totalTypedWords === 0
        ? 0
        : Math.max(0, Math.round((totalTypedWords - effectiveErrors) / mins));
    const wordAccuracyPct =
      totalTypedWords === 0
        ? 100
        : Math.max(0, Math.round((rightTypedWords / totalTypedWords) * 1000) / 10);

    const rule = TYPING_CATEGORY_RULES[activePassage.category];
    const passWpm = activePassage.targetWpm || rule.passWpm;
    const maxErrorPct = rule.maxErrorPct;
    const wordErrorPct =
      totalTypedWords === 0
        ? 100
        : Math.round((effectiveErrors / Math.max(totalTypedWords, 1)) * 1000) / 10;
    const isCustomPassage = activePassage.id.startsWith("custom-");
    const passedExam =
      !isCustomPassage &&
      totalTypedWords > 0 &&
      netWpm >= passWpm &&
      wordErrorPct <= maxErrorPct;

    return {
      isMpAsi,
      totalKeystrokes: totalKeys,
      correctKeystrokes: correctKeys,
      wrongKeystrokes: wrongKeys,
      fullMistakes,
      halfMistakes,
      effectiveErrors,
      errorHits,
      netStrokes,
      netDph,
      method1AccuracyPct,
      totalTypedWords,
      rightTypedWords,
      wordGrossWpm,
      wordNetWpm,
      wordAccuracyPct,
      passWpm,
      maxErrorPct,
      wordErrorPct,
      isCustomPassage,
      passedExam,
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
  }, [typedChars, typedWords, targetWords, completedWordCount, hasTrailingSpace, elapsedSec, finished, mpAsiMode, activePassage.category, activePassage.text, activePassage.targetWpm, activePassage.id, typed]);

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
    } else {
      setMpAsiMode(false);
    }
    setTyped("");
    setStartedAt(null);
    setElapsedSec(0);
    setFinished(false);
    setCompletedAt(null);
    setSubTab("arena");
    setTimeout(() => {
      passageContainerRef.current?.scrollTo({ top: 0 });
      inputRef.current?.focus({ preventScroll: true });
    }, 40);
  };

  const handleConfirmEarlySubmit = () => {
    const exactElapsed = startedAt
      ? Math.max(1, Math.floor((Date.now() - startedAt) / 1000))
      : elapsedSec;
    setElapsedSec(exactElapsed);
    setCompletedAt(new Date());
    setFinished(true);
    submitDialogRef.current?.close();
  };

  const handleCustomFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setUploadError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const isTxt =
      file.name.toLowerCase().endsWith(".txt") || file.type === "text/plain";
    if (!isTxt) {
      setUploadError("Please select a valid .txt plain text file.");
      e.target.value = "";
      return;
    }

    if (file.size > 102400) {
      setUploadError("File is too large. Maximum allowed size is 100 KB.");
      e.target.value = "";
      return;
    }

    try {
      const raw = await file.text();
      const cleaned = normalizeDocxText(raw);
      if (!cleaned) {
        setUploadError("The selected .txt file is empty.");
        return;
      }
      const trimmed = cleaned.slice(0, 15000);
      setCustomText(trimmed);
      if (!customTitle.trim()) {
        setCustomTitle(file.name.replace(/\.txt$/i, ""));
      }
      if (/[\u0900-\u097F]/.test(trimmed)) {
        setCustomLang("hi");
      } else {
        setCustomLang("en");
      }
    } catch {
      setUploadError("Unable to read the selected file. Please try pasting text.");
    }
  };

  const handleStartCustomPractice = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError("");
    const normalized = normalizeDocxText(customText);
    if (normalized.length < 15) {
      setUploadError("Please enter or upload at least 15 characters to practice.");
      return;
    }
    customIdRef.current += 1;
    const customPassage: TypingPassage = {
      id: `custom-${customIdRef.current}`,
      category: selectedCategory === "All" ? "State Exams" : selectedCategory,
      language: customLang,
      title: customTitle.trim() || "Custom Practice Passage",
      targetWpm: customLang === "hi" ? 30 : 35,
      isFreeDemo: true,
      text: normalized.slice(0, 15000),
    };
    setPassages((prev) => [customPassage, ...prev]);
    setSetupLang(customLang === "hi" ? "hi-unicode" : "en");
    setSetupSelectedId(customPassage.id);
    uploadDialogRef.current?.close();
    if (subTab !== "setup") {
      startPassage(customPassage);
    }
  };

  const handleDeleteCustomPassage = (id: string) => {
    setPassages((prev) => prev.filter((p) => p.id !== id));
    if (setupSelectedId === id) {
      const next = passages.find((p) => p.id !== id && p.language === setupTargetLang);
      if (next) setSetupSelectedId(next.id);
    }
  };

  const handleStartFromSetup = () => {
    if (!setupSelectedPassage) return;
    setDurationSec(setupDuration);
    setBackspaceMode(activeRulePreset.backspace);
    setMpAsiMode(activeRulePreset.mpAsi);
    setActivePassage(setupSelectedPassage);
    setTyped("");
    setStartedAt(null);
    setElapsedSec(0);
    setFinished(false);
    setCompletedAt(null);
    setSubTab("arena");
    setTimeout(() => {
      passageContainerRef.current?.scrollTo({ top: 0 });
      inputRef.current?.focus({ preventScroll: true });
    }, 40);
  };

  const handleShareReport = async () => {
    const minsStr = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
    const secsStr = String(elapsedSec % 60).padStart(2, "0");
    const shareUrl = `${window.location.origin}/typing-test`;
    const summaryText = [
      `Inspire Current Study — Typing Test Report`,
      `Candidate: ${candidateName}`,
      `Test: ${activePassage.title}`,
      `Net Speed: ${metrics.netWpm} WPM (Gross: ${metrics.grossWpm} WPM)`,
      `Accuracy: ${metrics.method1AccuracyPct}% | Errors: ${metrics.effectiveErrors}`,
      `Time Taken: ${minsStr}:${secsStr}`,
      `Practice here: ${shareUrl}`,
    ].join("\n");

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Typing Test Report — Inspire Current Study",
          text: summaryText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(summaryText);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (finished) return;
    const val = e.target.value;
    if (!startedAt && val.length > 0) {
      setStartedAt(Date.now());
    }
    setTyped(val);
    if (Array.from(val).length >= targetChars.length) {
      if (startedAt) {
        setElapsedSec(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
      }
      setCompletedAt(new Date());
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
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] overflow-x-hidden">
      {/* Main Header */}
      <header className="bg-[var(--sky)] text-white shadow-xs print:hidden">
        <div className="mx-auto max-w-5xl px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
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
          <div className="mx-auto max-w-5xl px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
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
                onClick={() => setSubTab("setup")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  subTab === "setup"
                    ? "bg-white text-[#0B7FC7]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Test Setup &amp; Preview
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

              <Link
                href="/ebooks/eb-hindi-english-typing"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-xs font-bold text-white whitespace-nowrap transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Download Passage PDF
              </Link>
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

      <main className="flex-1 mx-auto w-full max-w-5xl px-3 sm:px-6 py-6 sm:py-8 space-y-5">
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

            {/* Passages: Clean Test List when Category Selected, or Grid for All */}
            {selectedCategory !== "All" ? (
              <div className="space-y-4">
                {/* Compact Rules Bar */}
                {(() => {
                  const rule = TYPING_CATEGORY_RULES[selectedCategory];
                  return (
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-bold text-[var(--ink)]">
                        <span className="inline-flex items-center gap-1.5 text-[var(--primary)]">
                          <Keyboard className="h-3.5 w-3.5" />
                          {selectedCategory}
                        </span>
                        <span className="rounded-md bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 tabular-nums">
                          1 Word = 5 Key Strokes
                        </span>
                        <span className="tabular-nums">
                          Pass Speed:{" "}
                          <strong className="text-[var(--primary)]">
                            {rule.passWpm} WPM
                          </strong>
                        </span>
                        <span className="tabular-nums">
                          Max Error:{" "}
                          <strong className="text-[var(--danger)]">
                            {rule.maxErrorPct}%
                          </strong>
                        </span>
                        <span className="tabular-nums">
                          Duration:{" "}
                          <strong className="text-[var(--ink)]">
                            {rule.durationMin} Min
                          </strong>
                        </span>
                      </div>
                      {rule.pdfUrl && (
                        <Link
                          href={rule.pdfUrl}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--surface)] border border-[var(--border)] px-3 py-1 text-[11px] font-bold text-[var(--primary)] hover:border-[var(--sky)]"
                        >
                          <Download className="h-3 w-3" />
                          Practice PDF
                        </Link>
                      )}
                    </div>
                  );
                })()}

                {/* Numbered Test List Table */}
                {filteredPassages.length === 0 ? (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm font-semibold text-[var(--muted)]">
                    No tests match the selected language or search filter.
                  </div>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label={`${selectedCategory} typing tests`}
                    className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] sky-shadow"
                  >
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[var(--sky)] text-white text-xs uppercase tracking-wider">
                          <th className="px-4 py-3 font-extrabold whitespace-nowrap">
                            Test No.
                          </th>
                          <th className="px-4 py-3 font-extrabold">
                            Exercise / Passage Title
                          </th>
                          <th className="px-4 py-3 font-extrabold whitespace-nowrap">
                            Access
                          </th>
                          <th className="px-4 py-3 font-extrabold whitespace-nowrap">
                            PDF
                          </th>
                          <th className="px-4 py-3 font-extrabold text-right whitespace-nowrap">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {filteredPassages.map((p, idx) => {
                          const locked = !p.isFreeDemo && !hasActivePro;
                          const testNum = `Test-${String(idx + 1).padStart(2, "0")}`;
                          const pdfUrl =
                            TYPING_CATEGORY_RULES[p.category]?.pdfUrl;
                          return (
                            <tr
                              key={p.id}
                              className="hover:bg-[var(--surface-soft)]/50 transition-colors"
                            >
                              <td className="px-4 py-3.5 font-extrabold tabular-nums text-[var(--primary)] whitespace-nowrap">
                                {testNum}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-hindi font-bold text-[var(--ink)]">
                                  {p.title}
                                </div>
                                <div className="mt-0.5 text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                                  {p.language === "hi"
                                    ? "Hindi (हिंदी)"
                                    : "English"}{" "}
                                  · Target {p.targetWpm} WPM
                                </div>
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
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
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                {pdfUrl ? (
                                  <Link
                                    href={pdfUrl}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline"
                                  >
                                    <FileText className="h-3.5 w-3.5" />
                                    PDF
                                  </Link>
                                ) : (
                                  <span className="text-[var(--muted)]">—</span>
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-right whitespace-nowrap">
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
                                    Take Test →
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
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
            )}
          </div>
        )}

        {/* TAB 1.5: MODERN PRE-TEST SETUP & LIVE PREVIEW PANEL */}
        {subTab === "setup" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div>
                <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                  Test Setup &amp; Exercise Preview
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                  Configure language, duration, passage, and official exam rules before starting.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubTab("categories")}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
              >
                ← Back to Categories
              </button>
            </div>

            {/* Print-Only Passage Sheet (when clicking Print Passage in Setup) */}
            {setupSelectedPassage && (
              <div className="hidden print:block print-report-sheet rounded-xl border border-slate-300 bg-white p-6 space-y-4">
                <div className="border-b border-slate-300 pb-3">
                  <p className="text-xs font-bold uppercase text-slate-600">
                    Inspire Current Study · Typing Practice Passage
                  </p>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {setupSelectedPassage.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    {setupSelectedPassage.category} ·{" "}
                    {setupSelectedPassage.language === "hi" ? "Hindi" : "English"} ·{" "}
                    {setupPreviewStats.totalWords} words · {setupPreviewStats.totalChars} characters
                  </p>
                </div>
                <p className="font-hindi text-base leading-relaxed text-slate-900 whitespace-pre-wrap">
                  {setupSelectedPassage.text}
                </p>
              </div>
            )}

            {/* Section 1 & Section 2: Language & Duration */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 print:hidden">
              {/* 1. Select Language */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sky-shadow space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
                  1. Select Language
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "en", label: "English" },
                      { id: "hi-unicode", label: "Hindi (Unicode / Mangal)" },
                      { id: "hi-krutidev", label: "Hindi (Kruti Dev)" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSetupLang(item.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        setupLang === item.id
                          ? "bg-[var(--primary)] text-white"
                          : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {setupLang === "hi-krutidev" && (
                  <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-[11px] font-semibold text-[var(--primary)]">
                    Kruti Dev Indicator: Enable your system Kruti Dev 010 / Remington layout (or Mangal Inscript) in your OS keyboard switcher before typing.
                  </p>
                )}
              </div>

              {/* 2. Select Duration */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sky-shadow space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
                  2. Select Duration
                </h2>
                <div className="flex flex-wrap gap-2">
                  {SETUP_DURATIONS.map((d) => (
                    <button
                      key={d.seconds}
                      type="button"
                      onClick={() => setSetupDuration(d.seconds)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                        setupDuration === d.seconds
                          ? "bg-[var(--primary)] text-white"
                          : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Section 3: Exercise List & Passage Preview */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sky-shadow space-y-4 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
                  3. Exercise List &amp; Passage Preview
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setUploadError("");
                    setCustomLang(setupTargetLang);
                    uploadDialogRef.current?.showModal();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-soft)] border border-[var(--border)] hover:border-[var(--sky)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--primary)] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Custom Exercise
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left Panel: Scrollable Exercise List */}
                <div className="lg:col-span-5 rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden flex flex-col">
                  <div className="px-3.5 py-2.5 border-b border-[var(--border)] bg-[var(--surface-soft)] flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    <span>
                      {setupTargetLang === "hi" ? "Hindi" : "English"} Exercises (
                      {setupPassages.length})
                    </span>
                    <span>Select One</span>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto divide-y divide-[var(--border)]">
                    {setupPassages.map((p) => {
                      const isSelected = setupSelectedPassage?.id === p.id;
                      const isCustom = p.id.startsWith("custom-");
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center justify-between gap-2 px-3.5 py-2.5 transition-colors ${
                            isSelected
                              ? "bg-[var(--surface-soft)]"
                              : "hover:bg-[var(--surface)]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSetupSelectedId(p.id)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="font-hindi text-xs font-bold text-[var(--ink)] truncate">
                              {p.title}
                            </p>
                            <div className="mt-1 flex items-center gap-1.5">
                              <span className="rounded bg-[var(--surface)] border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--muted)]">
                                {p.category}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                                  p.isFreeDemo
                                    ? "bg-[var(--success-bg)] text-[var(--success)]"
                                    : hasActivePro
                                      ? "bg-[var(--surface-soft)] text-[var(--primary)]"
                                      : "bg-[var(--amber-bg)] text-[var(--amber)]"
                                }`}
                              >
                                {p.isFreeDemo
                                  ? "FREE"
                                  : hasActivePro
                                    ? "PRO"
                                    : "LOCKED"}
                              </span>
                            </div>
                          </button>
                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomPassage(p.id)}
                              aria-label={`Delete ${p.title}`}
                              className="rounded-lg p-1.5 text-[var(--danger)] hover:bg-[var(--danger-bg)] transition-colors shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Panel: Read-only Passage Preview & Live Stats */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-3">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 h-[230px] overflow-y-auto">
                    <p className="font-hindi text-sm sm:text-base leading-relaxed text-[var(--ink)] whitespace-pre-wrap break-words select-none">
                      {setupSelectedPassage?.text}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-bold tabular-nums text-[var(--ink)]">
                      <span>
                        Total Characters:{" "}
                        <strong className="text-[var(--primary)]">
                          {setupPreviewStats.totalChars}
                        </strong>
                      </span>
                      <span>
                        Total Words:{" "}
                        <strong className="text-[var(--primary)]">
                          {setupPreviewStats.totalWords}
                        </strong>
                      </span>
                      <span>
                        Avg. Word Length:{" "}
                        <strong className="text-[var(--primary)]">
                          {setupPreviewStats.avgWordLen}
                        </strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--sky)] px-3 py-1 text-xs font-bold text-[var(--ink)] transition-colors"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print Passage
                    </button>
                  </div>

                  <p className="text-[11px] font-semibold text-[var(--muted)]">
                    Note: Contents repeat automatically if test duration exceeds passage length.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 4: Select Exam Rules & Description */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sky-shadow space-y-4 print:hidden">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
                4. Select Exam Rules &amp; Description
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 flex flex-wrap gap-2">
                  {EXAM_RULE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSetupRulePreset(preset.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        setupRulePreset === preset.id
                          ? "bg-[var(--primary)] text-white"
                          : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-7 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3.5 text-xs space-y-1.5">
                  <p className="font-extrabold text-[var(--primary)]">
                    {activeRulePreset.label} — Official Rule Summary
                  </p>
                  <p className="text-[var(--ink)]">
                    <strong>Backspace:</strong> {activeRulePreset.backspaceText}
                  </p>
                  <p className="text-[var(--ink)]">
                    <strong>Error Counting:</strong> {activeRulePreset.errorMethod}
                  </p>
                  <p className="text-[var(--ink)]">
                    <strong>Skipped Words:</strong> {activeRulePreset.skippedRule}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border)] pt-4">
                {setupSelectedPassage &&
                !setupSelectedPassage.isFreeDemo &&
                !hasActivePro ? (
                  <Link
                    href="/typing-test/plans"
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--amber)] px-6 py-2.5 text-sm font-extrabold text-white shadow-xs"
                  >
                    <Lock className="h-4 w-4" />
                    Unlock Pro to Start
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartFromSetup}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-6 py-2.5 text-sm font-extrabold text-white btn-primary-tactile transition-colors"
                  >
                    <Keyboard className="h-4 w-4" />
                    Start Typing Test →
                  </button>
                )}
              </div>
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
          <div className="space-y-4">
            {/* Top Toolbar Card: Exam Badge + Duration Presets + Rules Toggles */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4 sky-shadow space-y-3 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-[var(--surface-soft)] border border-[var(--border)] px-3 py-1 text-xs font-extrabold text-[var(--primary)]">
                    {activePassage.category}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--muted)]">
                    {activePassage.language === "hi" ? "Hindi (हिंदी)" : "English"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {TIMER_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setDurationSec(opt.seconds);
                        startPassage(activePassage);
                      }}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                        durationSec === opt.seconds
                          ? "bg-[var(--primary)] text-white"
                          : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMpAsiMode((p) => !p)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                      metrics.isMpAsi
                        ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--sky)]"
                    }`}
                  >
                    MP ASI (ESB) Rules: {metrics.isMpAsi ? "ON" : "OFF"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setHighlightWord((p) => !p)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                      highlightWord
                        ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--sky)]"
                    }`}
                  >
                    Highlight Word: {highlightWord ? "ON" : "OFF"}
                  </button>

                  <button
                    type="button"
                    data-tour="typing-paper-mode"
                    aria-pressed={paperMode}
                    onClick={() => setPaperMode((p) => !p)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                      paperMode
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--sky)]"
                    }`}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>
                      {lang === "hi"
                        ? `पेपर / ऑफ-स्क्रीन मोड: ${paperMode ? "चालू" : "बंद"}`
                        : `Paper / Off-Screen Mode: ${paperMode ? "ON" : "OFF"}`}
                    </span>
                  </button>
                </div>

                <select
                  aria-label="Backspace rule"
                  value={backspaceMode}
                  onChange={(e) =>
                    setBackspaceMode(e.target.value as BackspaceMode)
                  }
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none transition-colors duration-150"
                >
                  <option value="allowed">Backspace: Allowed</option>
                  <option value="current_word">
                    Backspace: Current Word Only
                  </option>
                  <option value="disabled">Backspace: Disabled (Exam)</option>
                </select>
              </div>
            </div>

            {(metrics.isMpAsi || activePassage.language === "hi") && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2.5 text-xs text-[var(--ink)] space-y-1 print:hidden">
                {metrics.isMpAsi && (
                  <>
                    <p className="font-extrabold text-[var(--primary)]">
                      MP ASI (ESB) Official Formula Active
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      2 Paragraphs (600 words each · 30 min/para · 100 marks total / 50 per para · Min qualifying 30 marks).
                      Full Mistake (1.0): omitted, extra, wrong, transposed, or mangled word.
                      Half Mistake (0.5): spacing errors &amp; matra swaps (में↔मैं, की↔कि, ओर↔और, है↔हैं) — capped at 1.0/word.
                    </p>
                  </>
                )}
                {activePassage.language === "hi" && (
                  <p className="text-[11px] font-semibold text-[var(--primary)]">
                    Hindi Keyboard Tip: Use your system&apos;s Hindi keyboard (Mangal / Inscript or Remington / Kruti Dev / Google Input) for Hindi mode.
                  </p>
                )}
              </div>
            )}

            {/* Live Metrics: 4 Equal-Height Tabular Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:hidden">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4 sky-shadow flex flex-col justify-between min-h-[84px]">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)] flex items-center gap-1">
                  <Timer className="h-3.5 w-3.5 text-[var(--primary)] shrink-0" />
                  <span>{durationSec === 0 ? "Elapsed" : "Time Left"}</span>
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--ink)]">
                  {minsPart}:{secsPart}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4 sky-shadow flex flex-col justify-between min-h-[84px]">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  Net WPM
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--primary)]">
                  {metrics.netWpm}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4 sky-shadow flex flex-col justify-between min-h-[84px]">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  Accuracy
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--success)]">
                  {metrics.accuracyPct}%
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4 sky-shadow flex flex-col justify-between min-h-[84px]">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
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

            {/* Unified Typing Canvas Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sky-shadow space-y-4 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div className="min-w-0">
                  <span className="block truncate text-xs sm:text-sm font-extrabold text-[var(--primary)]">
                    {activePassage.title}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadError("");
                      uploadDialogRef.current?.showModal();
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors duration-150"
                  >
                    <Upload className="h-3 w-3" />
                    Upload Text
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCurrentPassage}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors duration-150"
                  >
                    <FileText className="h-3 w-3" />
                    Save .txt
                  </button>
                  <button
                    type="button"
                    onClick={() => startPassage(activePassage)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors duration-150"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Restart
                  </button>
                </div>
              </div>

              {paperMode ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-5 sm:p-6 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-extrabold text-[var(--primary)]">
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>
                      {lang === "hi"
                        ? "पेपर / ऑफ-स्क्रीन मोड सक्रिय"
                        : "Paper / Off-Screen Mode Active"}
                    </span>
                  </div>
                  <p className="font-hindi text-xs sm:text-sm text-[var(--ink)] max-w-xl mx-auto leading-relaxed">
                    {lang === "hi"
                      ? "BSF HCM / ऑफ़लाइन हार्डकॉपी परीक्षा अभ्यास के लिए स्क्रीन का पैसेज छिपा दिया गया है। अपने प्रिंटेड पेपर से नीचे टाइप करें — टाइमर, लाइव WPM, सटीकता और अंतिम रिपोर्ट सामान्य रूप से काम करते रहेंगे।"
                      : "The on-screen reading passage is hidden for BSF HCM / hardcopy sheet practice. Type from your printed sheet below — Timer, Live WPM, Accuracy, and Final Evaluation Report remain active."}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-1.5 text-xs font-bold text-white btn-primary-tactile transition-colors"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>
                        {lang === "hi"
                          ? "पैसेज PDF डाउनलोड / प्रिंट करें"
                          : "Download Passage PDF"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaperMode(false)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--sky)] px-4 py-1.5 text-xs font-bold text-[var(--ink)] transition-colors"
                    >
                      <span>
                        {lang === "hi"
                          ? "स्क्रीन पर पैसेज दिखाएँ"
                          : "Show On-Screen Passage"}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  ref={passageContainerRef}
                  style={{ fontSize: `${typingFontSize}px`, lineHeight: 1.85 }}
                  className="relative h-[168px] sm:h-[188px] overflow-y-auto overflow-x-hidden break-words rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-hindi select-none"
                >
                  {targetWords.map((word, wIdx) => {
                    const isCurrent = wIdx === currentWordIndex;
                    const typedWord = typedWords[wIdx];
                    const isTypedPast = wIdx < currentWordIndex;
                    let wordCls = "text-[var(--muted)]";
                    if (isTypedPast) {
                      wordCls =
                        typedWord === word
                          ? "text-[var(--success)]"
                          : "text-[var(--danger)] underline decoration-1 underline-offset-4";
                    } else if (isCurrent && highlightWord) {
                      wordCls =
                        "bg-[var(--surface-soft)] text-[var(--ink)] rounded-sm shadow-[inset_0_-2px_0_var(--primary)]";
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
              )}

              <textarea
                ref={inputRef}
                rows={5}
                value={typed}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                disabled={finished}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                style={{ fontSize: `${typingFontSize}px`, lineHeight: 1.85 }}
                placeholder={
                  activePassage.language === "hi"
                    ? "यहाँ टाइप करना शुरू करें..."
                    : "Start typing the passage above..."
                }
                className="w-full min-h-[140px] sm:min-h-[160px] resize-none font-hindi rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 focus:outline-none transition-colors duration-150 disabled:opacity-60"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold tabular-nums text-[var(--muted)]">
                    Progress: {Math.min(metrics.totalTypedWords, targetWords.length)} /{" "}
                    {targetWords.length} words
                  </span>

                  {/* Font Size Controls (A- / A+ / Reset) */}
                  <div
                    role="group"
                    aria-label="Passage and input font size"
                    className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs font-bold"
                  >
                    <button
                      type="button"
                      onClick={() => updateTypingFontSize(typingFontSize - 2)}
                      disabled={typingFontSize <= 14}
                      aria-label="Decrease font size"
                      className="rounded-full px-2.5 py-1 text-[var(--ink)] hover:bg-[var(--surface-soft)] disabled:opacity-40 transition-colors"
                    >
                      A-
                    </button>
                    <span className="px-2 tabular-nums text-[11px] font-extrabold text-[var(--primary)]">
                      {typingFontSize}px
                    </span>
                    <button
                      type="button"
                      onClick={() => updateTypingFontSize(typingFontSize + 2)}
                      disabled={typingFontSize >= 28}
                      aria-label="Increase font size"
                      className="rounded-full px-2.5 py-1 text-[var(--ink)] hover:bg-[var(--surface-soft)] disabled:opacity-40 transition-colors"
                    >
                      A+
                    </button>
                    {typingFontSize !== 18 && (
                      <button
                        type="button"
                        onClick={() => updateTypingFontSize(18)}
                        className="rounded-full px-2 py-1 text-[11px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {!finished && (
                  <button
                    type="button"
                    onClick={() => submitDialogRef.current?.showModal()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--success)] hover:bg-[#047857] px-5 py-2.5 text-sm font-extrabold text-white shadow-xs transition-colors duration-150"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Submit Exam
                  </button>
                )}
              </div>
            </div>

            {!finished && (
              <div className="hidden print:block rounded-xl border border-slate-300 bg-white p-6 text-slate-900 space-y-3">
                <div className="border-b border-slate-300 pb-2 flex items-center justify-between">
                  <p className="font-bold text-base">
                    Inspire Current Study — {activePassage.title}
                  </p>
                  <p className="text-xs text-slate-600">
                    {activePassage.category} · {targetWords.length} Words
                  </p>
                </div>
                <p
                  style={{ fontSize: `${typingFontSize}px`, lineHeight: 1.9 }}
                  className="font-hindi whitespace-pre-wrap leading-relaxed"
                >
                  {activePassage.text}
                </p>
              </div>
            )}

            {/* Official-Style Typing Test Evaluation Report (JR Typing Style) */}
            {finished && (
              <section
                aria-label="Typing Test Result Evaluation Sheet"
                className="print-report-sheet rounded-2xl border-2 border-[var(--sky)] bg-[var(--surface)] p-5 sm:p-7 space-y-6 sky-shadow"
              >
                {/* Report Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--border)] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)] print:border print:border-slate-300">
                      <Award className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                        Inspire Current Study · Official Evaluation
                      </p>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                        Typing Test Result Evaluation Sheet
                      </h2>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={handleShareReport}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--sky)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
                    >
                      {shareCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                          Copied for WhatsApp!
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5" />
                          Share Report
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--sky)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print / Save PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => startPassage(activePassage)}
                      className="rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-4 py-2 text-xs font-bold text-white btn-primary-tactile"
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

                {/* Candidate & Test Metadata Table */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-[var(--border)] text-xs sm:text-sm">
                    <tbody>
                      <tr className="border-b border-[var(--border)]">
                        <th className="w-1/4 bg-[var(--surface-soft)] px-3 py-2 text-left font-bold text-[var(--muted)] border-r border-[var(--border)]">
                          Candidate Name
                        </th>
                        <td className="w-1/4 px-3 py-2 font-extrabold text-[var(--ink)] border-r border-[var(--border)]">
                          {candidateName}
                        </td>
                        <th className="w-1/4 bg-[var(--surface-soft)] px-3 py-2 text-left font-bold text-[var(--muted)] border-r border-[var(--border)]">
                          Date &amp; Time
                        </th>
                        <td className="w-1/4 px-3 py-2 font-semibold tabular-nums text-[var(--ink)]">
                          {(completedAt ?? new Date()).toLocaleString()}
                        </td>
                      </tr>
                      <tr className="border-b border-[var(--border)]">
                        <th className="bg-[var(--surface-soft)] px-3 py-2 text-left font-bold text-[var(--muted)] border-r border-[var(--border)]">
                          Test / Exercise
                        </th>
                        <td className="px-3 py-2 font-hindi font-bold text-[var(--ink)] border-r border-[var(--border)]">
                          {activePassage.title}
                        </td>
                        <th className="bg-[var(--surface-soft)] px-3 py-2 text-left font-bold text-[var(--muted)] border-r border-[var(--border)]">
                          Language
                        </th>
                        <td className="px-3 py-2 font-semibold text-[var(--ink)]">
                          {activePassage.language === "hi"
                            ? "Hindi (हिंदी)"
                            : "English"}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[var(--surface-soft)] px-3 py-2 text-left font-bold text-[var(--muted)] border-r border-[var(--border)]">
                          Test Duration
                        </th>
                        <td className="px-3 py-2 font-semibold tabular-nums text-[var(--ink)] border-r border-[var(--border)]">
                          {durationSec === 0
                            ? "Practice Mode"
                            : `${Math.round(durationSec / 60)} Min`}
                        </td>
                        <th className="bg-[var(--surface-soft)] px-3 py-2 text-left font-bold text-[var(--muted)] border-r border-[var(--border)]">
                          Actual Time Taken
                        </th>
                        <td className="px-3 py-2 font-extrabold tabular-nums text-[var(--primary)]">
                          {String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:
                          {String(elapsedSec % 60).padStart(2, "0")} ({elapsedSec}s)
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Method 1 & Method 2 Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Method #1: 1 Word = 5 Key Strokes */}
                  <div className="rounded-xl border border-[var(--border)] overflow-hidden">
                    <div className="bg-[var(--sky)] px-4 py-2.5 text-white">
                      <h3 className="text-xs sm:text-sm font-extrabold">
                        Method #1: 1 Word = 5 Key Strokes
                      </h3>
                      <p className="text-[11px] text-white/90">
                        SSC / CRPF / BSF / SSB / Central Govt Rule
                      </p>
                    </div>
                    <table className="w-full border-collapse text-xs sm:text-sm">
                      <tbody className="divide-y divide-[var(--border)]">
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Gross Strokes
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums">
                            {metrics.totalKeystrokes}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Net Strokes
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums text-[var(--primary)]">
                            {metrics.netStrokes}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Gross Speed (WPM)
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums">
                            {metrics.grossWpm} WPM
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Net Speed (WPM)
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums text-[var(--primary)]">
                            {metrics.netWpm} WPM
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Net Speed (DPH)
                          </th>
                          <td className="px-3.5 py-2 text-right font-bold tabular-nums">
                            {metrics.netDph} DPH
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Errors (Full / Half)
                          </th>
                          <td className="px-3.5 py-2 text-right font-bold tabular-nums text-[var(--danger)]">
                            {metrics.effectiveErrors} ({metrics.fullMistakes}F,{" "}
                            {metrics.halfMistakes}H)
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Error Hits (Penalty Strokes)
                          </th>
                          <td className="px-3.5 py-2 text-right font-bold tabular-nums text-[var(--amber)]">
                            {metrics.errorHits}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Accuracy (%)
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums text-[var(--success)]">
                            {metrics.method1AccuracyPct}%
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Method #2: Space-Separated Words */}
                  <div className="rounded-xl border border-[var(--border)] overflow-hidden">
                    <div className="bg-[#0A69A6] px-4 py-2.5 text-white">
                      <h3 className="text-xs sm:text-sm font-extrabold">
                        Method #2: Space-Separated Words
                      </h3>
                      <p className="text-[11px] text-white/90">
                        State Govt / RPSC / Clerical Rule
                      </p>
                    </div>
                    <table className="w-full border-collapse text-xs sm:text-sm">
                      <tbody className="divide-y divide-[var(--border)]">
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Gross Speed (WPM)
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums">
                            {metrics.wordGrossWpm} WPM
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Net Speed (WPM)
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums text-[var(--primary)]">
                            {metrics.wordNetWpm} WPM
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Total Typed Words
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums">
                            {metrics.totalTypedWords}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Right Typed Words
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums text-[var(--success)]">
                            {metrics.rightTypedWords}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Mistakes
                          </th>
                          <td className="px-3.5 py-2 text-right font-bold tabular-nums text-[var(--danger)]">
                            {metrics.effectiveErrors} ({metrics.wordErrorPct}%)
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Accuracy (%)
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold tabular-nums text-[var(--success)]">
                            {metrics.wordAccuracyPct}%
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Result Status
                          </th>
                          <td className="px-3.5 py-2 text-right font-extrabold">
                            {metrics.isCustomPassage ? (
                              <span className="inline-flex rounded-full bg-[var(--surface-soft)] px-2.5 py-0.5 text-xs text-[var(--primary)]">
                                PRACTICE
                              </span>
                            ) : metrics.passedExam ? (
                              <span className="inline-flex rounded-full bg-[var(--success-bg)] px-2.5 py-0.5 text-xs text-[var(--success)]">
                                PASS
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-[var(--danger-bg)] px-2.5 py-0.5 text-xs text-[var(--danger)]">
                                FAIL
                              </span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <th className="px-3.5 py-2 text-left font-semibold text-[var(--muted)] bg-[var(--bg)]">
                            Remarks
                          </th>
                          <td className="px-3.5 py-2 text-right text-xs font-semibold text-[var(--ink)]">
                            {metrics.isCustomPassage
                              ? "Custom passage practice completed."
                              : metrics.passedExam
                                ? `Qualified (Target ${metrics.passWpm} WPM, Max ${metrics.maxErrorPct}% error).`
                                : `Target ${metrics.passWpm} WPM & ≤${metrics.maxErrorPct}% error required.`}
                          </td>
                        </tr>
                      </tbody>
                    </table>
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

                {/* Typed Passage Error Analysis */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                      Typed Passage Error Analysis
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[var(--muted)]">
                      <span>Normal = Correct</span>
                      <span>
                        <span className="font-bold text-[var(--danger)]">
                          WrongWord
                        </span>{" "}
                        <span className="font-bold text-[var(--success)]">
                          {"{RightWord}"}
                        </span>{" "}
                        = Full Mistake
                      </span>
                      <span>
                        <span className="font-bold text-[var(--amber)]">
                          HalfWord
                        </span>{" "}
                        <span className="font-bold text-[var(--success)]">
                          {"{RightWord}"}
                        </span>{" "}
                        = Half Mistake
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-hindi text-sm sm:text-base leading-[2]">
                    {metrics.wordDiffs.length === 0 ? (
                      <span className="text-[var(--muted)] text-xs">
                        No words were typed during this session.
                      </span>
                    ) : (
                      metrics.wordDiffs.map((d, i) => {
                        if (d.status === "correct") {
                          return (
                            <React.Fragment key={i}>{d.actual} </React.Fragment>
                          );
                        }
                        return (
                          <React.Fragment key={i}>
                            <span
                              className={`inline-flex items-baseline gap-1 rounded px-1 ${
                                d.status === "half"
                                  ? "bg-[var(--amber-bg)]"
                                  : "bg-[var(--danger-bg)]"
                              }`}
                            >
                              <span
                                className={`font-bold ${
                                  d.status === "half"
                                    ? "text-[var(--amber)]"
                                    : "text-[var(--danger)]"
                                }`}
                              >
                                {d.actual || "[skipped]"}
                              </span>
                              <span className="font-bold text-[var(--success)]">
                                {`{${d.expected}}`}
                              </span>
                            </span>{" "}
                          </React.Fragment>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Early Submit Confirmation Modal */}
      <dialog
        ref={submitDialogRef}
        closedby="any"
        aria-labelledby="submit-exam-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--ink)] sky-shadow"
      >
        <div className="flex items-start justify-between gap-3">
          <h2
            id="submit-exam-title"
            className="text-lg font-extrabold text-[var(--ink)]"
          >
            Submit Exam Early?
          </h2>
          <button
            type="button"
            onClick={() => submitDialogRef.current?.close()}
            aria-label="Close confirmation"
            className="rounded-full p-1 text-[var(--muted)] hover:bg-[var(--surface-soft)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
          {typed.trim().length === 0
            ? "You have not typed any text yet. Submitting now will end the test immediately."
            : `You have typed ${metrics.totalTypedWords} words in ${String(
                Math.floor(elapsedSec / 60)
              ).padStart(2, "0")}:${String(elapsedSec % 60).padStart(
                2,
                "0"
              )}. Submitting will stop the timer and generate your Evaluation Sheet.`}
        </p>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={() => submitDialogRef.current?.close()}
            className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)]"
          >
            Continue Typing
          </button>
          <button
            type="button"
            onClick={handleConfirmEarlySubmit}
            className="rounded-full bg-[var(--success)] hover:bg-[#047857] px-5 py-2 text-xs font-extrabold text-white"
          >
            Yes, Submit Exam
          </button>
        </div>
      </dialog>

      {/* Custom Paragraph / Upload Text Modal */}
      <dialog
        ref={uploadDialogRef}
        closedby="any"
        aria-labelledby="upload-text-title"
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--ink)] sky-shadow"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div>
            <h2
              id="upload-text-title"
              className="text-lg font-extrabold text-[var(--ink)]"
            >
              Upload or Paste Custom Text
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Load your own Hindi or English paragraph for typing practice.
            </p>
          </div>
          <button
            type="button"
            onClick={() => uploadDialogRef.current?.close()}
            aria-label="Close upload dialog"
            className="rounded-full p-1 text-[var(--muted)] hover:bg-[var(--surface-soft)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleStartCustomPractice} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="custom-title"
                className="block text-xs font-bold text-[var(--muted)] mb-1"
              >
                Passage Title (Optional)
              </label>
              <input
                id="custom-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. CRPF Practice Set"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs sm:text-sm text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="custom-lang"
                className="block text-xs font-bold text-[var(--muted)] mb-1"
              >
                Language
              </label>
              <select
                id="custom-lang"
                value={customLang}
                onChange={(e) => setCustomLang(e.target.value as "en" | "hi")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs sm:text-sm font-semibold text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none"
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिंदी)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-txt-file"
              className="block text-xs font-bold text-[var(--muted)] mb-1"
            >
              Upload .txt File (Max 100 KB)
            </label>
            <input
              id="custom-txt-file"
              type="file"
              accept=".txt,text/plain"
              onChange={handleCustomFileChange}
              className="block w-full text-xs text-[var(--muted)] file:mr-3 file:rounded-full file:border file:border-[var(--border)] file:bg-[var(--surface-soft)] file:px-3.5 file:py-1.5 file:text-xs file:font-bold file:text-[var(--primary)] hover:file:border-[var(--sky)]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="custom-textarea"
                className="text-xs font-bold text-[var(--muted)]"
              >
                Or Paste Custom Paragraph
              </label>
              <span className="text-[11px] font-semibold tabular-nums text-[var(--muted)]">
                {customText.trim()
                  ? customText.trim().split(/\s+/).length
                  : 0}{" "}
                words
              </span>
            </div>
            <textarea
              id="custom-textarea"
              rows={5}
              autoFocus
              value={customText}
              onChange={(e) => {
                const v = e.target.value;
                setCustomText(v);
                if (/[\u0900-\u097F]/.test(v)) {
                  setCustomLang("hi");
                }
              }}
              onBlur={() => {
                if (customText.trim()) {
                  setCustomText((prev) => normalizeDocxText(prev));
                }
              }}
              placeholder="Paste Hindi or English paragraph here (supports copy-paste from Word .docx)..."
              className="w-full font-hindi rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)] focus:border-[var(--sky)] focus:outline-none"
            />
          </div>

          {uploadError && (
            <p className="rounded-lg bg-[var(--danger-bg)] px-3 py-2 text-xs font-bold text-[var(--danger)]">
              {uploadError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => uploadDialogRef.current?.close()}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-5 py-2 text-xs font-extrabold text-white btn-primary-tactile"
            >
              Start Practice →
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

export default function TypingTestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <TypingTestContent />
    </Suspense>
  );
}
