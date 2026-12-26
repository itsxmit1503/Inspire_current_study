"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Download, Eye, Lock, Tag } from "lucide-react";
import {
  EBOOKS,
  EbookItem,
  MONTHLY_PDFS,
  MonthlyPdfIssue,
} from "@/data/mockContent";
import { InnerPageShell } from "@/components/InnerPageShell";
import {
  EbookSamplePreviewModal,
  SamplePreviewTarget,
} from "@/components/EbookSamplePreviewModal";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function EbooksLibraryPage() {
  const router = useRouter();
  const [lang] = useGlobalLang();
  const [ebooks, setEbooks] = useState<EbookItem[]>(EBOOKS);
  const [monthly, setMonthly] = useState<MonthlyPdfIssue[]>(MONTHLY_PDFS);
  const [priceFilter, setPriceFilter] = useState<"All" | "Free" | "Paid">("All");
  const [couponCode, setCouponCode] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [samplePreview, setSamplePreview] =
    useState<(SamplePreviewTarget & { slug: string }) | null>(null);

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
        if (data.ebooks) {
          const seen = new Set<string>();
          setEbooks(
            data.ebooks.filter((b) => {
              const k = (b.slug || b.titleEn || b.id).toLowerCase().trim();
              if (seen.has(k)) return false;
              seen.add(k);
              return true;
            })
          );
        }
        if (data.monthlyPdfs) {
          const seen = new Set<string>();
          setMonthly(
            data.monthlyPdfs.filter((m) => {
              const k = (m.slug || m.monthEn || m.id).toLowerCase().trim();
              if (seen.has(k)) return false;
              seen.add(k);
              return true;
            })
          );
        }
      } catch {
        // Keep static fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const allItems = [
    ...monthly.map((m) => ({
      id: m.id,
      slug: m.slug || m.id,
      titleHi: m.monthHi,
      titleEn: m.monthEn,
      subtitle: `${m.issueNumber} · ${m.languageTag}`,
      pages: m.pages,
      tag: m.year,
      isPaid: Boolean(m.isPaid) || Number(m.priceInr) > 0,
      priceInr: m.priceInr || 0,
      unlocked: Boolean(m.unlocked),
      coverImageUrl: m.coverImageUrl,
      previewImages: m.previewImages || [],
    })),
    ...ebooks.map((b) => ({
      id: b.id,
      slug: b.slug || b.id,
      titleHi: b.titleHi,
      titleEn: b.titleEn,
      subtitle: b.subtitle,
      pages: b.pages,
      tag: b.subjectTag,
      isPaid: b.isPaid,
      priceInr: b.priceInr,
      unlocked: Boolean(b.unlocked),
      coverImageUrl: b.coverImageUrl,
      previewImages: b.previewImages || [],
    })),
  ].filter((item) => {
    if (priceFilter === "Free") return !item.isPaid;
    if (priceFilter === "Paid") return item.isPaid;
    return true;
  });

  return (
    <InnerPageShell title="E-Books & PDFs Library" backHref="/" backLabel="Home">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-hindi text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-[var(--primary)]" />
              E-Books, Notes &amp; PPTX Library
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Free revision PDFs &amp; premium PYQ books for SSC, RPF, Railway NTPC, and MP Police.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 text-xs font-extrabold">
              {(["All", "Free", "Paid"] as const).map((pf) => (
                <button
                  key={pf}
                  type="button"
                  onClick={() => setPriceFilter(pf)}
                  className={`rounded-full px-4 py-1.5 transition-colors ${
                    priceFilter === pf
                      ? "bg-[var(--primary)] text-white"
                      : "text-[var(--muted)]"
                  }`}
                >
                  {pf}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Coupon Preview Bar */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-wrap items-center justify-between gap-3 sky-shadow">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary)]">
            <Tag className="h-4 w-4" />
            <span>Have a discount coupon? Preview savings:</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon (e.g. ICS2026)"
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold"
            />
            <button
              type="button"
              onClick={() =>
                setCouponMsg(
                  couponCode.trim()
                    ? `Coupon "${couponCode.trim()}" will be validated at checkout.`
                    : "Enter a coupon code to preview."
                )
              }
              className="rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white"
            >
              Check
            </button>
          </div>
          {couponMsg && (
            <p className="w-full text-xs font-semibold text-[var(--success)]">
              {couponMsg}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {allItems.map((item) => {
            const locked = item.isPaid && !item.unlocked;
            return (
              <Link
                key={item.id}
                href={`/ebooks/${item.slug}`}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow hover:border-[var(--sky)] transition-all flex flex-col justify-between"
              >
                <div className="relative aspect-[16/10] w-full bg-[#F4F9FD] dark:bg-[#091826] border-b border-[var(--border)] overflow-hidden">
                  {!locked && item.coverImageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.coverImageUrl}
                      alt={item.titleEn}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain p-2"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#E6F4FE] via-[#F7FBFF] to-[#FFFFFF] dark:from-[#0C2134] dark:to-[#081523]">
                      <span className="rounded-full bg-white dark:bg-[#0F2940] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--primary)] border border-[var(--border)]">
                        Inspire Current Study
                      </span>
                      <p className="mt-2 font-hindi text-sm font-extrabold line-clamp-2">
                        {item.titleEn}
                      </p>
                      <span className="mt-1 text-[11px] text-[var(--muted)]">
                        {item.pages} Pages
                      </span>
                      {locked && (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                          <Lock className="h-3 w-3" />
                          LOCKED · ₹{item.priceInr}
                        </span>
                      )}
                    </div>
                  )}
                  <span
                    className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white ${
                      item.isPaid ? "bg-[#0B7FC7]" : "bg-[#059669]"
                    }`}
                  >
                    {item.isPaid ? `₹${item.priceInr}` : "FREE"}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-hindi text-sm sm:text-base font-extrabold text-[var(--ink)]">
                      {item.titleEn}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2 text-xs font-bold text-[var(--primary)]">
                    <span>{item.tag}</span>
                    <div className="flex items-center gap-2">
                      {locked && item.previewImages.length > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSamplePreview({
                              id: item.id,
                              slug: item.slug,
                              title: lang === "hi" ? item.titleHi : item.titleEn,
                              priceInr: item.priceInr,
                              images: item.previewImages,
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--sky)]"
                        >
                          <Eye className="h-3 w-3 text-[var(--primary)]" />
                          {lang === "hi" ? "प्रीव्यू" : "Preview"}
                        </button>
                      )}
                      <span className="inline-flex items-center gap-1">
                        {locked ? <Lock className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                        {locked ? `Buy ₹${item.priceInr}` : "Download"}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <EbookSamplePreviewModal
        key={samplePreview?.id || "none"}
        target={samplePreview}
        lang={lang}
        onClose={() => setSamplePreview(null)}
        onBuyUnlock={() => {
          const slug = samplePreview?.slug;
          setSamplePreview(null);
          if (slug) {
            router.push(`/ebooks/${slug}`);
          }
        }}
      />
    </InnerPageShell>
  );
}
