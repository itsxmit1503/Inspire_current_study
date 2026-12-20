"use client";

import React, { useCallback, useState, useSyncExternalStore } from "react";
import { MotionConfig } from "framer-motion";
import {
  CurrentAffairArticle,
  Language,
  VideoClassItem,
} from "@/data/mockContent";
import { TopLiveTicker, BottomExamStrip } from "@/components/DualMarquee";
import { Header } from "@/components/Header";
import { ScrollSystem } from "@/components/ScrollSystem";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Hero } from "@/components/Hero";
import { NewsSection } from "@/components/NewsSection";
import { ReaderDrawer } from "@/components/ReaderDrawer";
import { ResourcesShelf } from "@/components/ResourcesShelf";
import { VideosSection } from "@/components/VideosSection";
import { VideoModal } from "@/components/VideoModal";
import { QuizArena } from "@/components/QuizArena";
import { ExamCalendar } from "@/components/ExamCalendar";
import { SubscribeBand } from "@/components/SubscribeBand";
import { Footer } from "@/components/Footer";
import { LoginModal } from "@/components/LoginModal";
import { ToastContainer, ToastMessage } from "@/components/Toast";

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

export default function HomePage() {
  const [lang, setLang] = useState<Language>("hi");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingItemLabel, setPendingItemLabel] = useState<string | null>(null);

  const bookmarkedIds = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getServerBookmarksSnapshot
  );
  const [activeArticle, setActiveArticle] =
    useState<CurrentAffairArticle | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoClassItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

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

  const handleLoginSuccess = useCallback(() => {
    setIsLoggedIn(true);
    if (pendingItemLabel) {
      notify(
        `Logged in as Guest Preview · "${pendingItemLabel}" ready!`,
        "success"
      );
    } else {
      notify("Logged in as Guest Preview", "success");
    }
    setPendingItemLabel(null);
  }, [pendingItemLabel, notify]);

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    notify("Signed out of Guest Preview.", "info");
  }, [notify]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
        <TopLiveTicker />
        <Header
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === "hi" ? "en" : "hi"))}
          isLoggedIn={isLoggedIn}
          onOpenLogin={() => {
            setPendingItemLabel(null);
            setLoginOpen(true);
          }}
          onLogout={handleLogout}
        />
        <ScrollSystem />

        <main className="flex-1">
          <Hero lang={lang} onSelectArticle={setActiveArticle} />

          <NewsSection
            lang={lang}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onSelectArticle={setActiveArticle}
          />

          <ResourcesShelf
            lang={lang}
            isLoggedIn={isLoggedIn}
            onRequireLogin={handleRequireLogin}
            onNotify={notify}
          />

          <VideosSection lang={lang} onSelectVideo={setActiveVideo} />

          <QuizArena lang={lang} />

          <ExamCalendar lang={lang} />

          <SubscribeBand lang={lang} onNotify={notify} />
        </main>

        <BottomExamStrip />
        <Footer lang={lang} />
        <MobileBottomNav />

        <ReaderDrawer
          lang={lang}
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
          isBookmarked={
            activeArticle ? bookmarkedIds.includes(activeArticle.id) : false
          }
          onToggleBookmark={handleToggleBookmark}
          onShareLink={handleShareArticle}
        />

        <VideoModal
          key={activeVideo?.id ?? "closed"}
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
          onNotify={notify}
        />

        <LoginModal
          open={loginOpen}
          onClose={() => {
            setLoginOpen(false);
            setPendingItemLabel(null);
          }}
          lang={lang}
          pendingItemLabel={pendingItemLabel}
          onLoginSuccess={handleLoginSuccess}
        />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}
