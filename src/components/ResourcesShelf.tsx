"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Download,
  Eye,
  FileText,
  Keyboard,
  Lock,
  X,
} from "lucide-react";
import {
  EbookItem,
  Language,
  MonthlyPdfIssue,
} from "@/data/mockContent";
import type { AuthUser } from "@/components/LoginModal";
import { loadRazorpayScript } from "@/lib/razorpayClient";
import {
  EbookSamplePreviewModal,
  SamplePreviewTarget,
} from "@/components/EbookSamplePreviewModal";

interface ResourcesShelfProps {
  lang: Language;
  monthlyPdfs: MonthlyPdfIssue[];
  ebooks: EbookItem[];
  user: AuthUser | null;
  onRequireLogin: (itemLabel: string) => void;
  onUnlocked: (ebookId: string) => void;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

export function ResourcesShelf({
  lang,
  monthlyPdfs,
  ebooks,
  user,
  onRequireLogin,
  onUnlocked,
  onNotify,
}: ResourcesShelfProps) {
  const [previewIssue, setPreviewIssue] = useState<MonthlyPdfIssue | null>(
    null
  );
  const [samplePreview, setSamplePreview] =
    useState<SamplePreviewTarget | null>(null);
  const [sampleMeta, setSampleMeta] = useState<{
    id: string;
    label: string;
    isPaid?: boolean;
    priceInr?: number;
    unlocked?: boolean;
  } | null>(null);
  const [priceFilter, setPriceFilter] = useState<"All" | "Free" | "Paid">(
    "All"
  );
  const [examFilter, setExamFilter] = useState<string>("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const EXAM_CHIPS = [
    "All",
    "SSC",
    "Railway NTPC",
    "RPF",
    "MP Police",
    "UP Police",
    "Current Affairs",
    "Sports GK",
  ];

  const matchesFilter = (item: {
    isPaid?: boolean;
    subjectTag?: string;
    titleEn?: string;
    monthEn?: string;
    subtitle?: string;
  }) => {
    const isPaid = Boolean(item.isPaid);
    if (priceFilter === "Free" && isPaid) return false;
    if (priceFilter === "Paid" && !isPaid) return false;
    if (examFilter === "All") return true;
    const hay = `${item.subjectTag || ""} ${item.titleEn || ""} ${
      item.monthEn || ""
    } ${item.subtitle || ""}`.toLowerCase();
    const needle = examFilter.toLowerCase();
    if (needle === "sports gk") {
      return hay.includes("khel") || hay.includes("sports");
    }
    if (needle === "current affairs") {
      return hay.includes("cm") || hay.includes("governor") || hay.includes("current");
    }
    return hay.includes(needle) || (needle === "railway ntpc" && hay.includes("ntpc"));
  };

  const dedupeByIdAndTitle = <
    T extends { id: string; monthEn?: string; titleEn?: string },
  >(
    list: T[]
  ): T[] => {
    const seenIds = new Set<string>();
    const seenTitles = new Set<string>();
    const out: T[] = [];
    for (const item of list) {
      if (seenIds.has(item.id)) continue;
      const titleKey = (item.monthEn || item.titleEn || "")
        .toLowerCase()
        .trim();
      if (titleKey && seenTitles.has(titleKey)) continue;
      seenIds.add(item.id);
      if (titleKey) seenTitles.add(titleKey);
      out.push(item);
    }
    return out;
  };

  const visibleMonthly = dedupeByIdAndTitle(monthlyPdfs).filter(matchesFilter);
  const visibleEbooks = dedupeByIdAndTitle(ebooks).filter(matchesFilter);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (previewIssue) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [previewIssue]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setPreviewIssue(null);
    dialog.addEventListener("close", onClose);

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
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const triggerProtectedDownload = async (id: string, label: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/ebooks/${encodeURIComponent(id)}/download`);
      const data = (await res.json()) as { pdfUrl?: string; error?: string };
      if (!res.ok || !data.pdfUrl) {
        onNotify(data.error || "Unable to authorize download.", "info");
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
      onNotify(`Downloading "${label}"...`, "success");
    } catch {
      onNotify("Download request failed.", "info");
    } finally {
      setBusyId(null);
    }
  };

  const handleAction = async (item: {
    id: string;
    label: string;
    isPaid?: boolean;
    priceInr?: number;
    unlocked?: boolean;
  }) => {
    const isPaidItem = Boolean(item.isPaid) || Number(item.priceInr) > 0;
    if (!isPaidItem || item.unlocked) {
      await triggerProtectedDownload(item.id, item.label);
      return;
    }

    if (!user) {
      onRequireLogin(item.label);
      return;
    }

    setBusyId(item.id);
    try {
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ebookId: item.id }),
      });
      const orderData = (await orderRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        title?: string;
        error?: string;
      };

      if (!orderRes.ok || !orderData.orderId) {
        onNotify(
          orderData.error || "Could not initialize Razorpay order.",
          "info"
        );
        return;
      }

      const loaded = await loadRazorpayScript();
      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!loaded || !window.Razorpay || !keyId) {
        onNotify("Razorpay Checkout is not configured yet.", "info");
        return;
      }

      const rzp = new window.Razorpay({
        key: keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Inspire Current Study",
        description: orderData.title || item.label,
        order_id: orderData.orderId,
        prefill: {
          name: user.name,
          email: user.email,
        },
        config: {
          display: {
            blocks: {
              upi: {
                name: "Pay via UPI / QR",
                instruments: [{ method: "upi" }],
              },
            },
            sequence: ["block.upi"],
            preferences: {
              show_default_blocks: true,
            },
          },
        },
        theme: { color: "#0B7FC7" },
        modal: {
          ondismiss: () => {
            setBusyId(null);
            onNotify("Payment cancelled. You can retry anytime.", "info");
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = (await verifyRes.json().catch(() => ({}))) as {
              error?: string;
            };
            if (verifyRes.ok) {
              onUnlocked(item.id);
              onNotify(
                `Payment verified! "${item.label}" is now unlocked.`,
                "success"
              );
            } else {
              onNotify(
                verifyData.error || "Payment verification failed. Contact support if debited.",
                "info"
              );
            }
          } catch {
            onNotify(
              "Network error verifying payment. Please refresh or contact support.",
              "info"
            );
          }
        },
      });
      rzp.on("payment.failed", (resp) => {
        setBusyId(null);
        onNotify(
          resp.error?.description || "Payment failed. Please try again.",
          "info"
        );
      });
      rzp.open();
    } catch {
      onNotify("Unable to start payment.", "info");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      {/* Universal All | Free | Paid + Exam Category Filter Bar */}
      <div className="bg-[var(--surface)] border-t border-[var(--border)] py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-1 text-xs font-extrabold self-start">
            {(["All", "Free", "Paid"] as const).map((pf) => (
              <button
                key={pf}
                type="button"
                onClick={() => setPriceFilter(pf)}
                className={`rounded-full px-4 py-1.5 transition-colors ${
                  priceFilter === pf
                    ? "bg-[var(--primary)] text-white"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {pf}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {EXAM_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setExamFilter(chip)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  examFilter === chip
                    ? "bg-[var(--sky)] text-white"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--sky)]"
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PPTX Slides & Topic Compilations */}
      <section
        id="monthly"
        aria-labelledby="monthly-heading"
        className="py-12 sm:py-16 bg-[var(--surface-soft)]/55 border-y border-[var(--border)]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2
            id="monthly-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
          >
            {lang === "hi"
              ? "PDFs एवं PPTX स्टडी स्लाइड्स"
              : "Study PDFs & PPTX Slide Decks"}
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleMonthly.map((issue) => {
              const isPaidIssue =
                Boolean(issue.isPaid) || Number(issue.priceInr) > 0;
              const issueNeedsPayment = isPaidIssue && !issue.unlocked;
              return (
              <motion.article
                key={issue.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow sky-shadow-hover hover:border-[var(--sky)] transition-all flex flex-col justify-between"
              >
                {/* Real Cover Slide Thumbnail (Free/Unlocked only) or Branded Locked Cover */}
                <div className="relative aspect-[16/10] w-full bg-[#F4F9FD] dark:bg-[#091826] border-b border-[var(--border)] overflow-hidden">
                  {!issueNeedsPayment &&
                  issue.coverImageUrl &&
                  issue.coverImageUrl !== "/images/logo.png" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={issue.coverImageUrl}
                      alt={`${issue.monthEn} cover`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#E6F4FE] via-[#F7FBFF] to-[#FFFFFF] dark:from-[#0C2134] dark:to-[#081523]">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#0F2940] px-2.5 py-1 border border-[var(--border)] shadow-sm">
                        <Image
                          src="/images/logo.png"
                          alt="Inspire Current Study"
                          width={32}
                          height={32}
                          className="h-4 w-4 rounded-full object-contain"
                        />
                        <span className="text-[10px] font-extrabold text-[var(--primary)]">
                          Inspire Current Study
                        </span>
                      </div>
                      <p className="mt-2.5 font-hindi text-sm font-extrabold text-[var(--ink)] line-clamp-2">
                        {lang === "hi" ? issue.monthHi : issue.monthEn}
                      </p>
                      <span className="mt-1 text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                        {issue.pages} Slides / Pages · {issue.languageTag}
                      </span>
                      {issueNeedsPayment && (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                          <Lock className="h-3 w-3" strokeWidth={2} />
                          LOCKED · ₹{issue.priceInr}
                        </span>
                      )}
                    </div>
                  )}
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#0F2940]/85 px-2.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                    {issue.issueNumber}
                  </span>
                  <span
                    className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums ${
                      isPaidIssue ? "bg-[#0B7FC7]" : "bg-[#059669]"
                    }`}
                  >
                    {isPaidIssue ? `₹${issue.priceInr}` : "FREE"}
                  </span>
                </div>

                <div className="p-5 flex flex-col gap-3.5">
                  <div>
                    <h3 className="font-hindi text-base font-extrabold text-[var(--ink)] leading-snug">
                      {lang === "hi" ? issue.monthHi : issue.monthEn}
                    </h3>
                    <div className="mt-1 flex items-center justify-between text-xs font-semibold text-[var(--muted)] tabular-nums">
                      <span>{issue.pages} Slides / Pages</span>
                      <span>
                        {issue.fileSize} ·{" "}
                        {isPaidIssue ? `₹${issue.priceInr}` : "Free"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setPreviewIssue(issue)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Topics
                    </motion.button>
                    {issueNeedsPayment &&
                      issue.previewImages &&
                      issue.previewImages.length > 0 && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            setSamplePreview({
                              id: issue.id,
                              title:
                                lang === "hi" ? issue.monthHi : issue.monthEn,
                              priceInr: issue.priceInr ?? 0,
                              images: issue.previewImages || [],
                            });
                            setSampleMeta({
                              id: issue.id,
                              label: issue.monthEn,
                              isPaid: isPaidIssue,
                              priceInr: issue.priceInr,
                              unlocked: issue.unlocked,
                            });
                          }}
                          className="inline-flex items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={1.75} />
                          {lang === "hi" ? "प्रीव्यू" : "Preview"}
                        </motion.button>
                      )}
                    <motion.button
                      type="button"
                      disabled={busyId === issue.id}
                      whileTap={{ scale: 0.96 }}
                      onClick={() =>
                        handleAction({
                          id: issue.id,
                          label: issue.monthEn,
                          isPaid: isPaidIssue,
                          priceInr: issue.priceInr,
                          unlocked: issue.unlocked,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 px-3 py-2 text-xs font-bold text-white btn-primary-tactile transition-colors"
                    >
                      {issueNeedsPayment ? (
                        <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      {issueNeedsPayment
                        ? `Buy ₹${issue.priceInr}`
                        : "Download"}
                    </motion.button>
                  </div>
                </div>
              </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real E-Books & PDFs with Actual First-Page Cover Thumbnails */}
      <section id="ebooks" aria-labelledby="ebooks-heading" className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="ebooks-heading"
              className="font-hindi text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]"
            >
              {lang === "hi" ? "E-Books और Notes" : "E-Books & Revision PDFs"}
            </h2>
            <Link
              href="/typing-test"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)] bg-[var(--surface-soft)] px-4 py-1.5 text-xs font-extrabold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
            >
              <Keyboard className="h-3.5 w-3.5" strokeWidth={2} />
              <span>
                {lang === "hi"
                  ? "ऑनलाइन Typing Test शुरू करें"
                  : "Open Typing Practice Test"}
              </span>
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleEbooks.map((book) => {
              const isPaidBook =
                Boolean(book.isPaid) || Number(book.priceInr) > 0;
              const needsPayment = isPaidBook && !book.unlocked;
              const isTypingBook = book.id === "eb-hindi-english-typing";
              return (
                <motion.article
                  key={book.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden sky-shadow sky-shadow-hover hover:border-[var(--sky)] transition-all flex flex-col justify-between"
                >
                  {/* Actual First-Page Cover Thumbnail (Free/Unlocked only) or Branded Locked Cover */}
                  <div className="relative aspect-[3/4] max-h-56 w-full bg-[#F4F9FD] dark:bg-[#091826] border-b border-[var(--border)] overflow-hidden">
                    {!needsPayment &&
                    book.coverImageUrl &&
                    book.coverImageUrl !== "/images/logo.png" ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={book.coverImageUrl}
                        alt={book.titleEn}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#E6F4FE] via-[#F7FBFF] to-[#FFFFFF] dark:from-[#0C2134] dark:to-[#081523]">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#0F2940] px-2.5 py-1 border border-[var(--border)] shadow-sm">
                          <Image
                            src="/images/logo.png"
                            alt="Inspire Current Study"
                            width={32}
                            height={32}
                            className="h-4 w-4 rounded-full object-contain"
                          />
                          <span className="text-[10px] font-extrabold text-[var(--primary)]">
                            Inspire Current Study
                          </span>
                        </div>
                        <p className="mt-2.5 font-hindi text-sm font-extrabold text-[var(--ink)] line-clamp-3">
                          {lang === "hi" ? book.titleHi : book.titleEn}
                        </p>
                        <span className="mt-1 text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                          {book.pages} Pages · {book.subjectTag}
                        </span>
                        {needsPayment && (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                            <Lock className="h-3 w-3" strokeWidth={2} />
                            LOCKED · ₹{book.priceInr}
                          </span>
                        )}
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-[#0B7FC7] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                      {book.subjectTag}
                    </span>
                    <span
                      className={`absolute bottom-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums ${
                        book.isPaid ? "bg-[#0B7FC7]" : "bg-[#059669]"
                      }`}
                    >
                      {book.isPaid ? `₹${book.priceInr}` : "FREE"}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-hindi text-sm sm:text-base font-extrabold text-[var(--ink)] leading-snug">
                        {lang === "hi" ? book.titleHi : book.titleEn}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                        {book.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--muted)] tabular-nums">
                        {book.pages} Pages
                      </span>
                      <div className="flex items-center gap-1.5">
                        {needsPayment &&
                          book.previewImages &&
                          book.previewImages.length > 0 && (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => {
                                setSamplePreview({
                                  id: book.id,
                                  title:
                                    lang === "hi" ? book.titleHi : book.titleEn,
                                  priceInr: book.priceInr,
                                  images: book.previewImages || [],
                                });
                                setSampleMeta({
                                  id: book.id,
                                  label: book.titleEn,
                                  isPaid: book.isPaid,
                                  priceInr: book.priceInr,
                                  unlocked: book.unlocked,
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--sky)] transition-colors"
                            >
                              <Eye className="h-3 w-3 text-[var(--primary)]" strokeWidth={2} />
                              {lang === "hi" ? "प्रीव्यू" : "Preview"}
                            </motion.button>
                          )}
                        {isTypingBook && (
                          <Link
                            href="/typing-test"
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--primary)] hover:border-[var(--sky)]"
                          >
                            <Keyboard className="h-3 w-3" strokeWidth={2} />
                            Practice
                          </Link>
                        )}
                        <motion.button
                          type="button"
                          disabled={busyId === book.id}
                          whileTap={{ scale: 0.96 }}
                          onClick={() =>
                            handleAction({
                              id: book.id,
                              label: book.titleEn,
                              isPaid: book.isPaid,
                              priceInr: book.priceInr,
                              unlocked: book.unlocked,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 px-3.5 py-1.5 text-xs font-bold text-white btn-primary-tactile transition-colors"
                        >
                          {needsPayment ? (
                            <>
                              <Lock className="h-3 w-3" strokeWidth={2} />
                              Buy ₹{book.priceInr}
                            </>
                          ) : (
                            <>
                              <Download
                                className="h-3.5 w-3.5"
                                strokeWidth={1.75}
                              />
                              Download
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preview Topics Modal */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="pdf-preview-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[var(--border)] p-0 shadow-2xl"
      >
        {previewIssue && (
          <div>
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileText
                  className="h-4 w-4 text-[var(--primary)]"
                  strokeWidth={1.75}
                />
                <h3
                  id="pdf-preview-title"
                  className="text-sm font-extrabold text-[var(--ink)]"
                >
                  {previewIssue.monthEn} · {previewIssue.issueNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewIssue(null)}
                aria-label="Close preview"
                className="p-1 rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                शामिल मुख्य विषय (Included Topics)
              </p>
              <ul className="space-y-2">
                {(lang === "hi"
                  ? previewIssue.topicsHi
                  : previewIssue.topics
                ).map((topic, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink)]"
                  >
                    <span className="tabular-nums text-xs font-bold text-[var(--primary)] pt-0.5">
                      0{idx + 1}
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 flex items-center justify-between border-t border-[var(--border)] text-xs text-[var(--muted)] tabular-nums">
                <span>
                  {previewIssue.pages} Slides · {previewIssue.fileSize}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const issue = previewIssue;
                    setPreviewIssue(null);
                    handleAction({
                      id: issue.id,
                      label: issue.monthEn,
                      isPaid: issue.isPaid,
                      priceInr: issue.priceInr,
                      unlocked: issue.unlocked,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Download
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>

      <EbookSamplePreviewModal
        key={samplePreview?.id || "none"}
        target={samplePreview}
        lang={lang}
        onClose={() => {
          setSamplePreview(null);
          setSampleMeta(null);
        }}
        onBuyUnlock={() => {
          const meta = sampleMeta;
          setSamplePreview(null);
          setSampleMeta(null);
          if (meta) handleAction(meta);
        }}
      />
    </>
  );
}
