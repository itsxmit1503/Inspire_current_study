"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Crown, Download, Keyboard, User } from "lucide-react";
import { InnerPageShell } from "@/components/InnerPageShell";

interface DashboardData {
  authenticated: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    typingSubscription: {
      planTitle: string;
      status: "active" | "pending_upi" | "expired";
      expiresAt: string | null;
    } | null;
  } | null;
  purchasedEbooks?: {
    orderId: string;
    ebookId: string;
    titleEn: string;
    subjectTag: string;
    pages: number;
    purchasedAt: string;
  }[];
  typingResults?: {
    id: string;
    examCategory: string;
    passageTitle: string;
    netWpm: number;
    accuracyPct: number;
    fullMistakes: number;
    halfMistakes: number;
    createdAt: string;
  }[];
}

export default function StudentDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/dashboard");
        if (!active) return;
        if (res.status === 401) {
          setData({ authenticated: false });
          return;
        }
        if (res.ok) {
          const json = (await res.json()) as DashboardData;
          setData(json);
        }
      } catch {
        // Ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleDownloadPurchased = async (ebookId: string) => {
    const res = await fetch(`/api/ebooks/${encodeURIComponent(ebookId)}/download`);
    if (res.ok) {
      const json = (await res.json()) as { pdfUrl?: string };
      if (json.pdfUrl) {
        window.open(json.pdfUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  return (
    <InnerPageShell title="Student Dashboard" backHref="/" backLabel="Home">
      {loading ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
          Loading your student dashboard...
        </div>
      ) : !data?.authenticated || !data.user ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-4 sky-shadow">
          <User className="h-10 w-10 mx-auto text-[var(--primary)]" />
          <h1 className="text-xl font-extrabold">Sign In to View Dashboard</h1>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Access your purchased E-Books/PDFs, active Typing Pro plan, and saved typing test scores.
          </p>
          <Link
            href="/"
            className="inline-flex rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-bold text-white btn-primary-tactile"
          >
            Go to Home &amp; Sign In
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Profile + Typing Pro Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2 sky-shadow">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
                Student Profile
              </p>
              <h1 className="text-xl font-extrabold">{data.user.name}</h1>
              <p className="text-xs text-[var(--muted)]">{data.user.email}</p>
              {data.user.phone && (
                <p className="text-xs text-[var(--muted)]">{data.user.phone}</p>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-3 sky-shadow">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)] flex items-center gap-1.5">
                  <Crown className="h-4 w-4" />
                  Typing Pro Membership
                </p>
                {data.user.typingSubscription?.status === "active" ? (
                  <>
                    <p className="mt-1 text-lg font-extrabold text-[var(--success)]">
                      Active — {data.user.typingSubscription.planTitle}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Expires:{" "}
                      {data.user.typingSubscription.expiresAt
                        ? new Date(
                            data.user.typingSubscription.expiresAt
                          ).toLocaleDateString("en-IN")
                        : "Active"}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-sm font-bold text-[var(--muted)]">
                    {data.user.typingSubscription?.status === "pending_upi"
                      ? "Pending UPI Verification"
                      : "Free Demo Plan"}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/typing-test"
                  className="rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white"
                >
                  Open Typing Arena
                </Link>
                <Link
                  href="/typing-test/plans"
                  className="rounded-full border border-[var(--border)] px-4 py-1.5 text-xs font-bold"
                >
                  View Plans
                </Link>
              </div>
            </div>
          </div>

          {/* Purchased E-Books */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3 sky-shadow">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--primary)]" />
              Purchased E-Books &amp; PDFs ({data.purchasedEbooks?.length || 0})
            </h2>
            {!data.purchasedEbooks || data.purchasedEbooks.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">
                No paid E-Books purchased yet.{" "}
                <Link href="/ebooks" className="text-[var(--primary)] font-bold hover:underline">
                  Browse Library →
                </Link>
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {data.purchasedEbooks.map((eb) => (
                  <div
                    key={eb.orderId}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-bold">{eb.titleEn}</p>
                      <p className="text-[11px] text-[var(--muted)]">
                        {eb.subjectTag} · {eb.pages} Pages
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadPurchased(eb.ebookId)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Typing Scores */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3 sky-shadow">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-[var(--primary)]" />
              Recent Typing Test Scores ({data.typingResults?.length || 0})
            </h2>
            {!data.typingResults || data.typingResults.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">
                Complete a typing test to track your WPM and accuracy here.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {data.typingResults.map((r) => (
                  <div
                    key={r.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold">{r.passageTitle}</p>
                      <p className="text-[11px] text-[var(--muted)]">
                        {r.examCategory} · {new Date(r.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-extrabold text-[var(--primary)]">
                        {r.netWpm} WPM
                      </p>
                      <p className="text-[11px] text-[var(--success)]">
                        {r.accuracyPct}% Acc
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </InnerPageShell>
  );
}
