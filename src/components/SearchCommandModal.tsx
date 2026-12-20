"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, BookOpen, FileText, Search, X } from "lucide-react";
import {
  CURRENT_AFFAIRS,
  CurrentAffairArticle,
  EBOOKS,
  Language,
  MONTHLY_PDFS,
} from "@/data/mockContent";

interface SearchCommandModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onSelectArticle: (article: CurrentAffairArticle) => void;
}

export function SearchCommandModal({
  open,
  onClose,
  lang,
  onSelectArticle,
}: SearchCommandModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setTimeout(() => inputRef.current?.focus(), 30);
    } else if (dialog.open) {
      dialog.close();
      setQuery("");
    }
  }, [open]);

  // Light-dismiss fallback for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  const normalized = query.trim().toLowerCase();

  const matchingArticles = useMemo(() => {
    if (!normalized) return CURRENT_AFFAIRS.slice(0, 4);
    return CURRENT_AFFAIRS.filter(
      (a) =>
        a.headlineHi.toLowerCase().includes(normalized) ||
        a.headlineEn.toLowerCase().includes(normalized) ||
        a.category.toLowerCase().includes(normalized) ||
        a.summaryHi.toLowerCase().includes(normalized) ||
        a.summaryEn.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const matchingResources = useMemo(() => {
    const pdfs = MONTHLY_PDFS.map((p) => ({
      id: p.id,
      title: `${p.monthEn} ${p.year} (${p.issueNumber})`,
      meta: `${p.pages} Pages · ${p.fileSize}`,
      href: "#monthly",
    }));
    const books = EBOOKS.map((b) => ({
      id: b.id,
      title: `${b.subjectTag} — ${b.titleEn}`,
      meta: `${b.pages} Pages · Free PDF`,
      href: "#ebooks",
    }));
    const all = [...pdfs, ...books];
    if (!normalized) return all.slice(0, 3);
    return all.filter(
      (r) =>
        r.title.toLowerCase().includes(normalized) ||
        r.meta.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="cmd-search-title"
      className="m-auto w-[calc(100%-2rem)] max-w-xl border border-[var(--hairline)] p-0 shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3">
        <Search className="h-4 w-4 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
        <input
          ref={inputRef}
          id="cmd-search-title"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            lang === "hi"
              ? "Current affairs, PDF, या exam खोजें..."
              : "Search current affairs, PDFs, or exams..."
          }
          className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="p-1 text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--hairline)]">
        {/* Articles Group */}
        <div className="p-3">
          <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Articles ({matchingArticles.length})
          </p>
          {matchingArticles.length === 0 ? (
            <p className="px-2 py-2 text-xs text-[var(--muted)]">
              No matching articles found.
            </p>
          ) : (
            <ul className="space-y-1">
              {matchingArticles.map((article) => (
                <li key={article.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectArticle(article);
                      onClose();
                    }}
                    className="w-full flex items-start justify-between gap-3 px-2 py-2 text-left hover:bg-[var(--soft-wash)] transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <BookOpen
                        className="h-4 w-4 mt-0.5 shrink-0 text-[var(--accent)]"
                        strokeWidth={1.75}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--ink)] truncate">
                          {lang === "hi" ? article.headlineHi : article.headlineEn}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {article.category} · {article.readingTimeMin} min read
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--muted)]"
                      strokeWidth={1.75}
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Resources Group */}
        <div className="p-3">
          <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Resources ({matchingResources.length})
          </p>
          {matchingResources.length === 0 ? (
            <p className="px-2 py-2 text-xs text-[var(--muted)]">
              No matching resources found.
            </p>
          ) : (
            <ul className="space-y-1">
              {matchingResources.map((res) => (
                <li key={res.id}>
                  <a
                    href={res.href}
                    onClick={onClose}
                    className="w-full flex items-center justify-between gap-3 px-2 py-2 hover:bg-[var(--soft-wash)] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText
                        className="h-4 w-4 shrink-0 text-[var(--accent)]"
                        strokeWidth={1.75}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--ink)] truncate">
                          {res.title}
                        </p>
                        <p className="text-xs text-[var(--muted)]">{res.meta}</p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--muted)]"
                      strokeWidth={1.75}
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
