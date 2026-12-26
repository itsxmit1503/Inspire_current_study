"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Download, Lock } from "lucide-react";
import {
  EBOOKS,
  EbookItem,
  MONTHLY_PDFS,
  MonthlyPdfIssue,
} from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";

function EbookDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug || "");

  const [item, setItem] = useState<{
    id: string;
    titleHi: string;
    titleEn: string;
    subtitle: string;
    pages: number;
    tag: string;
    isPaid: boolean;
    priceInr: number;
    unlocked: boolean;
    coverImageUrl?: string;
  } | null>(() => {
    const eb = EBOOKS.find((b) => b.slug === slug || b.id === slug);
    if (eb) {
      return {
        id: eb.id,
        titleHi: eb.titleHi,
        titleEn: eb.titleEn,
        subtitle: eb.subtitle,
        pages: eb.pages,
        tag: eb.subjectTag,
        isPaid: eb.isPaid,
        priceInr: eb.priceInr,
        unlocked: !eb.isPaid,
        coverImageUrl: eb.isPaid ? undefined : eb.coverImageUrl,
      };
    }
    const mp = MONTHLY_PDFS.find((m) => m.slug === slug || m.id === slug);
    if (mp) {
      return {
        id: mp.id,
        titleHi: mp.monthHi,
        titleEn: mp.monthEn,
        subtitle: `${mp.issueNumber} · ${mp.languageTag}`,
        pages: mp.pages,
        tag: mp.year,
        isPaid: Boolean(mp.isPaid) || Number(mp.priceInr) > 0,
        priceInr: mp.priceInr || 0,
        unlocked: !(Boolean(mp.isPaid) || Number(mp.priceInr) > 0),
        coverImageUrl: mp.isPaid ? undefined : mp.coverImageUrl,
      };
    }
    return null;
  });
  const [msg, setMsg] = useState("");
  const [coupon, setCoupon] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as {
          ebooks?: EbookItem[];
          monthlyPdfs?: MonthlyPdfIssue[];
        };
        const eb = (data.ebooks || []).find((b) => b.slug === slug || b.id === slug);
        if (eb) {
          setItem({
            id: eb.id,
            titleHi: eb.titleHi,
            titleEn: eb.titleEn,
            subtitle: eb.subtitle,
            pages: eb.pages,
            tag: eb.subjectTag,
            isPaid: eb.isPaid,
            priceInr: eb.priceInr,
            unlocked: Boolean(eb.unlocked),
            coverImageUrl: eb.coverImageUrl,
          });
          return;
        }
        const mp = (data.monthlyPdfs || []).find((m) => m.slug === slug || m.id === slug);
        if (mp) {
          const isPaidMp = Boolean(mp.isPaid) || Number(mp.priceInr) > 0;
          setItem({
            id: mp.id,
            titleHi: mp.monthHi,
            titleEn: mp.monthEn,
            subtitle: `${mp.issueNumber} · ${mp.languageTag}`,
            pages: mp.pages,
            tag: mp.year,
            isPaid: isPaidMp,
            priceInr: mp.priceInr || 0,
            unlocked: !isPaidMp || Boolean(mp.unlocked),
            coverImageUrl: mp.coverImageUrl,
          });
        }
      } catch {
        // Keep fallback
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (!item) {
    return (
      <InnerPageShell title="E-Book" backHref="/ebooks" backLabel="Library">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="font-bold">Study resource not found.</p>
          <Link
            href="/ebooks"
            className="mt-4 inline-flex rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white"
          >
            Back to Library
          </Link>
        </div>
      </InnerPageShell>
    );
  }

  const locked = item.isPaid && !item.unlocked;

  const handleDownload = async () => {
    setMsg("");
    try {
      const res = await fetch(`/api/ebooks/${encodeURIComponent(item.id)}/download`);
      const data = (await res.json()) as { pdfUrl?: string; error?: string };
      if (!res.ok || !data.pdfUrl) {
        setMsg(data.error || "Purchase or sign-in required to download.");
        return;
      }
      const a = document.createElement("a");
      a.href = data.pdfUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.download = "";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setMsg("Download started!");
    } catch {
      setMsg("Unable to authorize download.");
    }
  };

  return (
    <InnerPageShell title={item.tag} backHref="/ebooks" backLabel="Library">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow grid grid-cols-1 md:grid-cols-2">
        <div className="aspect-[3/4] bg-[#F4F9FD] dark:bg-[#091826] border-b md:border-b-0 md:border-r border-[var(--border)] flex items-center justify-center p-4">
          {!locked && item.coverImageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={item.coverImageUrl}
              alt={item.titleEn}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="text-center space-y-2">
              <span className="inline-block rounded-full bg-white dark:bg-[#0F2940] px-3 py-1 text-[11px] font-extrabold text-[var(--primary)] border border-[var(--border)]">
                Inspire Current Study
              </span>
              <p className="font-hindi text-lg font-extrabold text-[var(--ink)]">
                {item.titleEn}
              </p>
              <p className="text-xs text-[var(--muted)]">{item.pages} Pages</p>
              {locked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                  <Lock className="h-3.5 w-3.5" />
                  LOCKED · ₹{item.priceInr}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-[var(--surface-soft)] px-3 py-1 text-xs font-extrabold text-[var(--primary)]">
              {item.tag}
            </span>
            <h1 className="font-hindi text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
              {item.titleHi}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              {item.subtitle}
            </p>
            <p className="text-xs font-bold text-[var(--ink)]">
              Pages: {item.pages} · Price:{" "}
              {item.isPaid ? `₹${item.priceInr}` : "FREE"}
            </p>

            {locked && (
              <div className="pt-2 space-y-2">
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  placeholder="Coupon code (optional)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            {locked ? (
              <Link
                href="/#ebooks"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white btn-primary-tactile"
              >
                <Lock className="h-4 w-4" />
                Buy &amp; Unlock ₹{item.priceInr}
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleDownload}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white btn-primary-tactile"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </button>
            )}
            {msg && (
              <p className="text-xs font-semibold text-center text-[var(--primary)]">
                {msg}
              </p>
            )}
          </div>
        </div>
      </div>
    </InnerPageShell>
  );
}

export default function EbookDetailPage() {
  return (
    <Suspense
      fallback={
        <InnerPageShell title="E-Book" backHref="/ebooks" backLabel="Library">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
            Loading E-Book details...
          </div>
        </InnerPageShell>
      }
    >
      <EbookDetailContent />
    </Suspense>
  );
}
