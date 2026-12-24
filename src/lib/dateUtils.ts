import type { CurrentAffairArticle } from "@/data/mockContent";

export type DatePreset = "all" | "today" | "yesterday" | "7days" | "custom";

const IST_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

/**
 * Formats an instant (Date) into a YYYY-MM-DD calendar key in IST (Asia/Kolkata),
 * avoiding UTC vs local timezone off-by-one bugs.
 */
export function toISTDateKey(date: Date): string {
  return IST_FORMATTER.format(date);
}

/**
 * Returns today's YYYY-MM-DD key in IST (Asia/Kolkata).
 */
export function getISTTodayKey(): string {
  return toISTDateKey(new Date());
}

/**
 * Shifts a YYYY-MM-DD calendar key by `deltaDays` without timezone drift.
 */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return dateKey;
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(utc.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function formatKey(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/**
 * Resolves an article's canonical YYYY-MM-DD calendar date in IST.
 * Priority:
 * 1. Explicit full calendar date in `dateLabelEn` (e.g. "20 December 2026", "Dec 24, 2026", "2026-12-24").
 * 2. `createdAt` timestamp converted to IST (Asia/Kolkata).
 * 3. Relative labels ("Today", "Yesterday", "N days ago") or month+day in `dateLabelEn` anchored to IST today.
 */
export function resolveArticleISTDateKey(
  article: Pick<CurrentAffairArticle, "createdAt" | "dateLabelEn">
): string | null {
  const label = (article.dateLabelEn || "").trim();

  // 1. ISO YYYY-MM-DD
  const isoMatch = label.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  // "20 December 2026" or "20 Dec, 2026"
  const dayFirstFull = label.match(
    /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*[,\s]+(\d{4})\b/i
  );
  if (dayFirstFull) {
    const m = MONTH_MAP[dayFirstFull[2].toLowerCase()];
    if (m) {
      return formatKey(Number(dayFirstFull[3]), m, Number(dayFirstFull[1]));
    }
  }

  // "Dec 20, 2026" or "December 20 2026"
  const monthFirstFull = label.match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})[,\s]+(\d{4})\b/i
  );
  if (monthFirstFull) {
    const m = MONTH_MAP[monthFirstFull[1].toLowerCase()];
    if (m) {
      return formatKey(Number(monthFirstFull[3]), m, Number(monthFirstFull[2]));
    }
  }

  // 2. MongoDB / API ISO timestamp in IST
  if (article.createdAt) {
    const parsed = new Date(article.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return toISTDateKey(parsed);
    }
  }

  // 3. Relative fallback when createdAt is absent (static mock data)
  const todayKey = getISTTodayKey();
  if (/^today\b/i.test(label)) return todayKey;
  if (/^yesterday\b/i.test(label)) return shiftDateKey(todayKey, -1);

  const daysAgoMatch = label.match(/(\d+)\s*days?\s*ago/i);
  if (daysAgoMatch) {
    return shiftDateKey(todayKey, -Number(daysAgoMatch[1]));
  }

  const currentYear = Number(todayKey.slice(0, 4));
  const monthDayMatch = label.match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})\b/i
  );
  if (monthDayMatch) {
    const m = MONTH_MAP[monthDayMatch[1].toLowerCase()];
    if (m) {
      return formatKey(currentYear, m, Number(monthDayMatch[2]));
    }
  }

  return null;
}

export function matchesArticleDateFilter(
  article: Pick<CurrentAffairArticle, "createdAt" | "dateLabelEn">,
  datePreset: DatePreset,
  customDate: string
): boolean {
  if (datePreset === "all") return true;

  const artKey = resolveArticleISTDateKey(article);
  if (!artKey) return false;

  const todayKey = getISTTodayKey();
  if (datePreset === "today") return artKey === todayKey;
  if (datePreset === "yesterday") return artKey === shiftDateKey(todayKey, -1);
  if (datePreset === "7days") {
    const sevenDaysAgoKey = shiftDateKey(todayKey, -6);
    return artKey >= sevenDaysAgoKey && artKey <= todayKey;
  }
  if (datePreset === "custom" && customDate) {
    return artKey === customDate;
  }
  return true;
}
