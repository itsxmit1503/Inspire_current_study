"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Share2, Sparkles } from "lucide-react";
import { CURRENT_AFFAIRS, CurrentAffairArticle } from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";

function CurrentAffairDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug || "");
  const [article, setArticle] = useState<CurrentAffairArticle | null>(() => {
    return (
      CURRENT_AFFAIRS.find((a) => a.slug === slug || a.id === slug) || null
    );
  });
  const [lang, setLang] = useState<"hi" | "en">("hi");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as { articles?: CurrentAffairArticle[] };
        const found = (data.articles || []).find(
          (a) => a.slug === slug || a.id === slug
        );
        if (found) setArticle(found);
      } catch {
        // Keep static fallback
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (!article) {
    return (
      <InnerPageShell title="Current Affairs" backHref="/current-affairs" backLabel="All News">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="font-bold">Article not found.</p>
          <Link
            href="/current-affairs"
            className="mt-4 inline-flex rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white"
          >
            Back to Current Affairs
          </Link>
        </div>
      </InnerPageShell>
    );
  }

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <InnerPageShell title={article.category} backHref="/current-affairs" backLabel="All News">
      <article className="mx-auto max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow">
        {article.imageUrl && (
          <div className="aspect-video w-full bg-[var(--surface-soft)] overflow-hidden border-b border-[var(--border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt={article.headlineEn}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-xs font-extrabold text-[var(--primary)]">
                {article.category}
              </span>
              {article.source && (
                <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
                  Source: {article.source}
                </span>
              )}
              <span className="text-xs text-[var(--muted)]">
                {lang === "hi" ? article.dateLabelHi : article.dateLabelEn}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLang("hi")}
                  className={`rounded-full px-2.5 py-1 ${
                    lang === "hi" ? "bg-[var(--primary)] text-white" : "text-[var(--muted)]"
                  }`}
                >
                  हिंदी
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`rounded-full px-2.5 py-1 ${
                    lang === "en" ? "bg-[var(--primary)] text-white" : "text-[var(--muted)]"
                  }`}
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-bold hover:border-[var(--sky)]"
              >
                <Share2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                {copied ? "Copied!" : "Share"}
              </button>
            </div>
          </div>

          <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold text-[var(--ink)] leading-snug">
            {lang === "hi" ? article.headlineHi : article.headlineEn}
          </h1>

          <p className="font-hindi text-sm sm:text-base text-[var(--ink)] leading-relaxed">
            {lang === "hi" ? article.summaryHi : article.summaryEn}
          </p>

          {(lang === "hi" ? article.bulletPointsHi : article.bulletPointsEn)
            ?.length > 0 && (
            <ul className="space-y-2.5 border-t border-[var(--border)] pt-4">
              {(lang === "hi"
                ? article.bulletPointsHi
                : article.bulletPointsEn
              ).map((bp, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 font-hindi text-sm text-[var(--ink)]"
                >
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-[var(--sky)] shrink-0" />
                  <span>{bp}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="rounded-xl border border-[var(--sky)]/40 bg-[var(--surface-soft)] p-4 space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Exam Key Point
            </p>
            <p className="font-hindi text-sm font-semibold text-[var(--ink)]">
              {lang === "hi" ? article.examKeyPointHi : article.examKeyPointEn}
            </p>
          </div>
        </div>
      </article>
    </InnerPageShell>
  );
}

export default function CurrentAffairDetailPage() {
  return (
    <Suspense
      fallback={
        <InnerPageShell title="Current Affairs" backHref="/current-affairs" backLabel="All News">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
            Loading article...
          </div>
        </InnerPageShell>
      }
    >
      <CurrentAffairDetailContent />
    </Suspense>
  );
}
