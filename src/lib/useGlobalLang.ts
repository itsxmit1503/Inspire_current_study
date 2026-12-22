"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Language } from "@/data/mockContent";

const LANG_KEY = "ics-lang";

function subscribeLang(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ics-lang-change", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ics-lang-change", callback);
  };
}

function getLangSnapshot(): Language {
  try {
    const val = localStorage.getItem(LANG_KEY);
    return val === "en" ? "en" : "hi";
  } catch {
    return "hi";
  }
}

function getServerLangSnapshot(): Language {
  return "hi";
}

export function useGlobalLang(): [
  Language,
  () => void,
  (next: Language) => void,
] {
  const lang = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getServerLangSnapshot
  );

  const setGlobalLang = useCallback((next: Language) => {
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event("ics-lang-change"));
  }, []);

  const toggleLang = useCallback(() => {
    const curr = getLangSnapshot();
    setGlobalLang(curr === "hi" ? "en" : "hi");
  }, [setGlobalLang]);

  return [lang, toggleLang, setGlobalLang];
}
