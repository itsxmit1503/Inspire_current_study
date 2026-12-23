/**
 * Official MP ASI (ESB) Hindi Typing Evaluation Formula
 * ---------------------------------------------------------------------------
 * - Structure: 2 paragraphs (600 words each, 30 min per paragraph, 100 marks
 *   total / 50 per paragraph, min qualifying 30 marks, optional two 1-min
 *   warm-up sessions).
 * - Full Mistake (1.0): Omitted word/number, extra word/number, wrong word/
 *   number replacement, swapped/transposed word order, or mangled non-existent
 *   words.
 * - Half Mistake (0.5): Spacing errors (missing space between words or extra
 *   space inside a word) and common Hindi spelling/matra swaps
 *   (में↔मैं, की↔कि, ओर↔और, है↔हैं) or minor 1-char matra/spelling swaps.
 *   Capped at 1.0 full mistake max per word.
 * - Error % Formula:
 *   errorPercent = ((fullMistakes + (halfMistakes / 2)) * 100) / totalWordsInPassage
 */

export function normalizeTypingWord(word: string): string {
  return word
    .normalize("NFC")
    .replace(/[\u200B\u200C\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface MpAsiWordDiff {
  expected: string;
  actual: string;
  status: "correct" | "half" | "wrong";
  reason?: string;
}

export interface MpAsiEvaluation {
  totalWordsInPassage: number;
  fullMistakes: number;
  halfMistakes: number;
  officialErrorPercent: number;
  marksEstimatePerPara: number;
  marksEstimateTotal: number;
  qualifiedEstimate: boolean;
  wordDiffs: MpAsiWordDiff[];
}

const HINDI_MATRA_SWAP_PAIRS: [string, string][] = [
  ["में", "मैं"],
  ["की", "कि"],
  ["ओर", "और"],
  ["है", "हैं"],
  ["नहीं", "नही"],
  ["थी", "थीं"],
  ["था", "थे"],
  ["हुआ", "हुए"],
  ["गया", "गये"],
  ["कर", "करके"],
];

function isCommonHindiMatraSwap(a: string, b: string): boolean {
  for (const [x, y] of HINDI_MATRA_SWAP_PAIRS) {
    if ((a === x && b === y) || (a === y && b === x)) return true;
  }
  return false;
}

/**
 * Checks if two Hindi/English words differ by at most 1 minor character/matra
 * without being a completely mangled non-existent word (e.g., length >= 4 and
 * single matra/diacritic difference).
 */
function isMinorMatraOrSpellingSwap(expected: string, actual: string): boolean {
  if (!expected || !actual) return false;
  if (isCommonHindiMatraSwap(expected, actual)) return true;

  const expChars = Array.from(expected);
  const actChars = Array.from(actual);
  if (expChars.length < 3 || actChars.length < 3) return false;
  if (Math.abs(expChars.length - actChars.length) > 1) return false;

  // Compute simple Levenshtein distance <= 1 for minor matra swap
  const m = expChars.length;
  const n = actChars.length;
  let diffs = 0;
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (expChars[i] === actChars[j]) {
      i++;
      j++;
    } else {
      diffs++;
      if (diffs > 1) return false;
      if (m > n) i++;
      else if (n > m) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < m || j < n) diffs++;
  // Only count as half mistake if it's a matra/vowel-sign or minor 1-char swap
  // and not a severe consonant mangling like "पाठशाला" -> "पाशाला"
  if (diffs === 1 && m === n) return true;
  return false;
}

export function evaluateMpAsiTyping(
  targetText: string,
  typedText: string,
  isFinished: boolean
): MpAsiEvaluation {
  const targetWords = targetText
    .trim()
    .split(/\s+/)
    .map(normalizeTypingWord)
    .filter(Boolean);
  const rawTyped = typedText.trim();
  const typedWords = rawTyped
    ? rawTyped.split(/\s+/).map(normalizeTypingWord).filter(Boolean)
    : [];
  const totalWordsInPassage = Math.max(targetWords.length, 1);
  const hasTrailingSpace = /\s$/.test(typedText);

  const compareLen = isFinished
    ? targetWords.length
    : Math.min(
        targetWords.length,
        hasTrailingSpace
          ? typedWords.length
          : Math.max(typedWords.length - 1, 0)
      );

  let fullMistakes = 0;
  let halfMistakes = 0;
  const wordDiffs: MpAsiWordDiff[] = [];

  let tIdx = 0;
  let aIdx = 0;

  while (tIdx < compareLen) {
    const exp = targetWords[tIdx] ?? "";
    const act = typedWords[aIdx] ?? "";

    if (aIdx >= typedWords.length) {
      // Omitted word
      fullMistakes += 1;
      wordDiffs.push({
        expected: exp,
        actual: "",
        status: "wrong",
        reason: "Omitted word (1.0)",
      });
      tIdx++;
      continue;
    }

    if (exp === act) {
      wordDiffs.push({ expected: exp, actual: act, status: "correct" });
      tIdx++;
      aIdx++;
      continue;
    }

    // Check missing space between two target words (e.g. "मुझेजाना" vs "मुझे जाना")
    const nextExp = targetWords[tIdx + 1];
    if (nextExp && act === `${exp}${nextExp}` && tIdx + 1 < compareLen) {
      halfMistakes += 1;
      wordDiffs.push({
        expected: `${exp} ${nextExp}`,
        actual: act,
        status: "half",
        reason: "Missing space (0.5)",
      });
      tIdx += 2;
      aIdx += 1;
      continue;
    }

    // Check extra space inside a word (e.g. "पाठ शाला" vs "पाठशाला")
    const nextAct = typedWords[aIdx + 1];
    if (nextAct && `${act}${nextAct}` === exp) {
      halfMistakes += 1;
      wordDiffs.push({
        expected: exp,
        actual: `${act} ${nextAct}`,
        status: "half",
        reason: "Extra space in word (0.5)",
      });
      tIdx += 1;
      aIdx += 2;
      continue;
    }

    // Check swapped / transposed adjacent words ("मुझे जाना है" -> "मुझे है जाना")
    if (
      nextExp &&
      nextAct &&
      tIdx + 1 < compareLen &&
      act === nextExp &&
      nextAct === exp
    ) {
      fullMistakes += 1;
      wordDiffs.push({
        expected: `${exp} ${nextExp}`,
        actual: `${act} ${nextAct}`,
        status: "wrong",
        reason: "Transposed word order (1.0)",
      });
      tIdx += 2;
      aIdx += 2;
      continue;
    }

    // Check common Hindi matra/spelling swap (0.5, capped at 1.0 per word)
    if (isMinorMatraOrSpellingSwap(exp, act)) {
      halfMistakes += 1;
      wordDiffs.push({
        expected: exp,
        actual: act,
        status: "half",
        reason: "Matra/spelling swap (0.5)",
      });
      tIdx++;
      aIdx++;
      continue;
    }

    // Otherwise: wrong word replacement or mangled non-existent word (1.0 max per word)
    fullMistakes += 1;
    wordDiffs.push({
      expected: exp,
      actual: act,
      status: "wrong",
      reason: "Wrong/mangled word (1.0)",
    });
    tIdx++;
    aIdx++;
  }

  // Extra words typed beyond target passage when finished
  if (isFinished && aIdx < typedWords.length) {
    const extraCount = typedWords.length - aIdx;
    fullMistakes += extraCount;
    for (let k = aIdx; k < typedWords.length; k++) {
      wordDiffs.push({
        expected: "(extra)",
        actual: typedWords[k],
        status: "wrong",
        reason: "Extra word (1.0)",
      });
    }
  }

  const effectiveMistakes = fullMistakes + halfMistakes / 2;
  const officialErrorPercent =
    Math.round(((effectiveMistakes * 100) / totalWordsInPassage) * 100) / 100;

  // 50 marks per paragraph, 100 total for 2 paragraphs (qualifying >= 30/100)
  const marksEstimatePerPara = Math.max(
    0,
    Math.round(50 * Math.max(0, 1 - officialErrorPercent / 100) * 10) / 10
  );
  const marksEstimateTotal = Math.round(marksEstimatePerPara * 2 * 10) / 10;

  return {
    totalWordsInPassage,
    fullMistakes,
    halfMistakes,
    officialErrorPercent,
    marksEstimatePerPara,
    marksEstimateTotal,
    qualifiedEstimate: marksEstimateTotal >= 30,
    wordDiffs,
  };
}
