"use client";

import React, { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import {
  COMMUNITY_POSTS,
  CURRENT_AFFAIRS,
  CommunityPostItem,
  CurrentAffairArticle,
  DAILY_QUIZ,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEST_SERIES,
  EBOOKS,
  EXAM_CALENDAR,
  EbookItem,
  ExamCalendarEntry,
  MONTHLY_PDFS,
  MonthlyPdfIssue,
  QuizQuestion,
  SiteSettingsData,
  TestSeriesItem,
  VIDEO_CLASSES,
  VideoClassItem,
} from "@/data/mockContent";
import { TopLiveTicker } from "@/components/DualMarquee";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { NewsSection } from "@/components/NewsSection";
import { TypingSpotlight } from "@/components/TypingSpotlight";
import type { AuthUser } from "@/components/LoginModal";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { useGlobalLang } from "@/lib/useGlobalLang";

const ScrollSystem = dynamic(
  () => import("@/components/ScrollSystem").then((m) => m.ScrollSystem),
  { ssr: false }
);
const CommunityFeed = dynamic(() =>
  import("@/components/CommunityFeed").then((m) => m.CommunityFeed)
);
const ResourcesShelf = dynamic(() =>
  import("@/components/ResourcesShelf").then((m) => m.ResourcesShelf)
);
const VideosSection = dynamic(() =>
  import("@/components/VideosSection").then((m) => m.VideosSection)
);
const QuizArena = dynamic(() =>
  import("@/components/QuizArena").then((m) => m.QuizArena)
);
const TestSeriesSection = dynamic(() =>
  import("@/components/TestSeriesSection").then((m) => m.TestSeriesSection)
);
const ExamCalendar = dynamic(() =>
  import("@/components/ExamCalendar").then((m) => m.ExamCalendar)
);
const SubscribeBand = dynamic(() =>
  import("@/components/SubscribeBand").then((m) => m.SubscribeBand)
);
const Footer = dynamic(() =>
  import("@/components/Footer").then((m) => m.Footer)
);

const ReaderDrawer = dynamic(() =>
  import("@/components/ReaderDrawer").then((m) => m.ReaderDrawer)
);
const VideoModal = dynamic(() =>
  import("@/components/VideoModal").then((m) => m.VideoModal)
);
const LoginModal = dynamic(() =>
  import("@/components/LoginModal").then((m) => m.LoginModal)
);

const BOOKMARKS_KEY = "ics-bookmarked-articles";
const EMPTY_BOOKMARKS: string[] = [];
let cachedRawBookmarks: string | null = null;
let cachedParsedBookmarks: string[] = EMPTY_BOOKMARKS;

function subscribeBookmarks(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === BOOKMARKS_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ics-bookmarks-change", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ics-bookmarks-change", callback);
  };
}

function dedupeItems<T extends { id?: string; slug?: string }>(
  items: T[],
  fallbackKey: (item: T) => string
): T[] {
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    const idKey = item.id ? String(item.id).trim() : "";
    if (idKey && seenIds.has(idKey)) continue;
    const key = (fallbackKey(item) || item.slug || idKey)
      .toLowerCase()
      .trim();
    if (key && seenKeys.has(key)) continue;
    if (idKey) seenIds.add(idKey);
    if (key) seenKeys.add(key);
    result.push(item);
  }
  return result;
}

function getBookmarksSnapshot(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (raw === cachedRawBookmarks) return cachedParsedBookmarks;
    cachedRawBookmarks = raw;
    if (!raw) {
      cachedParsedBookmarks = EMPTY_BOOKMARKS;
      return cachedParsedBookmarks;
    }
    const parsed = JSON.parse(raw);
    cachedParsedBookmarks = Array.isArray(parsed) ? parsed : EMPTY_BOOKMARKS;
    return cachedParsedBookmarks;
  } catch {
    return EMPTY_BOOKMARKS;
  }
}

function getServerBookmarksSnapshot(): string[] {
  return EMPTY_BOOKMARKS;
}

export interface HomeInitialData {
  articles?: CurrentAffairArticle[];
  communityPosts?: CommunityPostItem[];
  monthlyPdfs?: MonthlyPdfIssue[];
  ebooks?: EbookItem[];
  videos?: VideoClassItem[];
  exams?: ExamCalendarEntry[];
  quiz?: QuizQuestion[];
  testSeries?: TestSeriesItem[];
  hasActivePro?: boolean;
  settings?: SiteSettingsData;
}

export default function HomeClient({
  initialData,
}: {
  initialData?: HomeInitialData;
}) {
  const [lang, toggleLang] = useGlobalLang();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingItemLabel, setPendingItemLabel] = useState<string | null>(null);

  const [articles, setArticles] = useState<CurrentAffairArticle[]>(
    initialData?.articles ?? CURRENT_AFFAIRS
  );
  const [communityPosts, setCommunityPosts] = useState<CommunityPostItem[]>(
    initialData?.communityPosts ?? COMMUNITY_POSTS
  );
  const [monthlyPdfs, setMonthlyPdfs] = useState<MonthlyPdfIssue[]>(
    initialData?.monthlyPdfs ?? MONTHLY_PDFS
  );
  const [ebooks, setEbooks] = useState<EbookItem[]>(
    initialData?.ebooks ?? EBOOKS
  );
  const [exams, setExams] = useState<ExamCalendarEntry[]>(
    initialData?.exams ?? EXAM_CALENDAR
  );
  const [videos, setVideos] = useState<VideoClassItem[]>(
    initialData?.videos ?? VIDEO_CLASSES
  );
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(
    initialData?.quiz ?? DAILY_QUIZ
  );
  const [testSeries, setTestSeries] = useState<TestSeriesItem[]>(
    initialData?.testSeries ??
      DEFAULT_TEST_SERIES.map((t) => ({
        ...t,
        unlocked: !t.isPro,
        targetUrl: t.isPro ? undefined : t.targetUrl,
      }))
  );
  const [hasActivePro, setHasActivePro] = useState(
    initialData?.hasActivePro ?? false
  );
  const [settings, setSettings] = useState<SiteSettingsData>(
    initialData?.settings ?? DEFAULT_SITE_SETTINGS
  );

  const bookmarkedIds = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getServerBookmarksSnapshot
  );
  const [activeArticle, setActiveArticle] =
    useState<CurrentAffairArticle | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoClassItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const fetchBootstrap = useCallback(async () => {
    try {
      const [meRes, contentRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/content"),
      ]);
      if (meRes.ok) {
        const meData = (await meRes.json()) as { user: AuthUser | null };
        setUser(meData.user);
      }
      if (contentRes.ok) {
        const cData = (await contentRes.json()) as {
          articles?: CurrentAffairArticle[];
          communityPosts?: CommunityPostItem[];
          monthlyPdfs?: MonthlyPdfIssue[];
          ebooks?: EbookItem[];
          videos?: VideoClassItem[];
          exams?: ExamCalendarEntry[];
          quiz?: QuizQuestion[];
          testSeries?: TestSeriesItem[];
          hasActivePro?: boolean;
          settings?: SiteSettingsData;
        };
        if (cData.articles?.length)
          setArticles(dedupeItems(cData.articles, (a) => a.headlineEn));
        if (cData.communityPosts?.length)
          setCommunityPosts(
            dedupeItems(
              cData.communityPosts,
              (p) => `${p.category}::${p.captionEn || p.captionHi}`
            )
          );
        if (cData.monthlyPdfs?.length)
          setMonthlyPdfs(dedupeItems(cData.monthlyPdfs, (m) => m.monthEn));
        if (cData.ebooks?.length)
          setEbooks(dedupeItems(cData.ebooks, (b) => b.titleEn));
        if (cData.videos?.length) setVideos(cData.videos);
        if (cData.exams?.length) setExams(cData.exams);
        if (cData.quiz?.length) setQuizQuestions(cData.quiz);
        if (cData.testSeries) setTestSeries(cData.testSeries);
        if (typeof cData.hasActivePro === "boolean") {
          setHasActivePro(cData.hasActivePro);
        }
        if (cData.settings) setSettings(cData.settings);
      }
    } catch {
      // Keep initial fallback data
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const meRes = await fetch("/api/auth/me");
        if (!active) return;
        let currentUser: AuthUser | null = null;
        if (meRes.ok) {
          const meData = (await meRes.json()) as { user: AuthUser | null };
          currentUser = meData.user;
          setUser(currentUser);
        }
        if (!currentUser && initialData) {
          return;
        }
        const contentRes = await fetch("/api/content");
        if (!active) return;
        if (contentRes.ok) {
          const cData = (await contentRes.json()) as {
            articles?: CurrentAffairArticle[];
            communityPosts?: CommunityPostItem[];
            monthlyPdfs?: MonthlyPdfIssue[];
            ebooks?: EbookItem[];
            videos?: VideoClassItem[];
            exams?: ExamCalendarEntry[];
            quiz?: QuizQuestion[];
            testSeries?: TestSeriesItem[];
            hasActivePro?: boolean;
            settings?: SiteSettingsData;
          };
          if (cData.articles?.length)
            setArticles(dedupeItems(cData.articles, (a) => a.headlineEn));
          if (cData.communityPosts?.length)
            setCommunityPosts(
              dedupeItems(
                cData.communityPosts,
                (p) => `${p.category}::${p.captionEn || p.captionHi}`
              )
            );
          if (cData.monthlyPdfs?.length)
            setMonthlyPdfs(dedupeItems(cData.monthlyPdfs, (m) => m.monthEn));
          if (cData.ebooks?.length)
            setEbooks(dedupeItems(cData.ebooks, (b) => b.titleEn));
          if (cData.videos?.length) setVideos(cData.videos);
          if (cData.exams?.length) setExams(cData.exams);
          if (cData.quiz?.length) setQuizQuestions(cData.quiz);
          if (cData.testSeries) setTestSeries(cData.testSeries);
          if (typeof cData.hasActivePro === "boolean") {
            setHasActivePro(cData.hasActivePro);
          }
          if (cData.settings) setSettings(cData.settings);
        }
      } catch {
        // Keep initial fallback data
      }
    })();
    return () => {
      active = false;
    };
  }, [initialData]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (text: string, tone: "info" | "success" = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const handleToggleBookmark = useCallback(
    (articleId: string) => {
      const current = getBookmarksSnapshot();
      const exists = current.includes(articleId);
      const next = exists
        ? current.filter((id) => id !== articleId)
        : [...current, articleId];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      window.dispatchEvent(new Event("ics-bookmarks-change"));
      notify(
        exists ? "Removed from saved articles." : "Article saved for revision.",
        exists ? "info" : "success"
      );
    },
    [notify]
  );

  const handleShareArticle = useCallback(
    async (article: CurrentAffairArticle) => {
      const shareUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/#today`
          : "";
      try {
        if (navigator.clipboard && shareUrl) {
          await navigator.clipboard.writeText(
            `${article.headlineHi} — ${shareUrl}`
          );
        }
        notify("Article link copied to clipboard.", "success");
      } catch {
        notify("Share link ready.", "info");
      }
    },
    [notify]
  );

  const handleRequireLogin = useCallback((itemLabel: string) => {
    setPendingItemLabel(itemLabel);
    setLoginOpen(true);
  }, []);

  const handleAuthSuccess = useCallback(
    (signedInUser: AuthUser) => {
      setUser(signedInUser);
      setPendingItemLabel(null);
      notify(`Welcome, ${signedInUser.name}!`, "success");
      fetchBootstrap();
    },
    [notify, fetchBootstrap]
  );

  const handleLogout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    notify("Signed out.", "info");
    fetchBootstrap();
  }, [notify, fetchBootstrap]);

  const handleUnlocked = useCallback((ebookId: string) => {
    setEbooks((prev) =>
      prev.map((b) => (b.id === ebookId ? { ...b, unlocked: true } : b))
    );
    setMonthlyPdfs((prev) =>
      prev.map((m) => (m.id === ebookId ? { ...m, unlocked: true } : m))
    );
  }, []);

  const vis = settings.sectionVisibility || DEFAULT_SITE_SETTINGS.sectionVisibility!;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
        <TopLiveTicker
          headlines={settings.tickerHeadlines}
          tickerItems={settings.tickerItems}
        />
        <Header
          lang={lang}
          onToggleLang={toggleLang}
          user={user}
          onOpenLogin={() => {
            setPendingItemLabel(null);
            setLoginOpen(true);
          }}
          onLogout={handleLogout}
        />
        <ScrollSystem />

        <main className="flex-1">
          <Hero
            lang={lang}
            articles={articles}
            monthlyPdfs={monthlyPdfs}
            ebooks={ebooks}
            onSelectArticle={setActiveArticle}
          />

          {vis.news && (
            <NewsSection
              lang={lang}
              articles={articles}
              bookmarkedIds={bookmarkedIds}
              onToggleBookmark={handleToggleBookmark}
              onSelectArticle={setActiveArticle}
            />
          )}

          {vis.community && (
            <CommunityFeed
              lang={lang}
              posts={communityPosts}
              onNotify={notify}
            />
          )}

          {(vis.monthly || vis.ebooks) && (
            <ResourcesShelf
              lang={lang}
              monthlyPdfs={monthlyPdfs}
              ebooks={ebooks}
              user={user}
              onRequireLogin={handleRequireLogin}
              onUnlocked={handleUnlocked}
              onNotify={notify}
            />
          )}

          {vis.typingSpotlight && <TypingSpotlight lang={lang} />}

          {vis.videos && (
            <VideosSection
              lang={lang}
              videos={videos}
              onSelectVideo={setActiveVideo}
            />
          )}

          {vis.quiz && <QuizArena lang={lang} questions={quizQuestions} />}

          {vis.testSeries !== false && (
            <TestSeriesSection
              lang={lang}
              items={testSeries}
              hasActivePro={hasActivePro}
            />
          )}

          {vis.exams && <ExamCalendar lang={lang} exams={exams} />}

          <SubscribeBand lang={lang} onNotify={notify} />
        </main>

        <Footer lang={lang} settings={settings} />

        {activeArticle && (
          <ReaderDrawer
            lang={lang}
            article={activeArticle}
            onClose={() => setActiveArticle(null)}
            isBookmarked={bookmarkedIds.includes(activeArticle.id)}
            onToggleBookmark={handleToggleBookmark}
            onShareLink={handleShareArticle}
          />
        )}

        {activeVideo && (
          <VideoModal
            key={activeVideo.id}
            video={activeVideo}
            onClose={() => setActiveVideo(null)}
            onNotify={notify}
          />
        )}

        {loginOpen && (
          <LoginModal
            open={loginOpen}
            onClose={() => {
              setLoginOpen(false);
              setPendingItemLabel(null);
            }}
            lang={lang}
            pendingItemLabel={pendingItemLabel}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
