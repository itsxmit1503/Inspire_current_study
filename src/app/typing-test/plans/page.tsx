"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  QrCode,
  ShieldCheck,
  Tag,
  Timer,
  X,
} from "lucide-react";
import {
  CouponDTO,
  DEFAULT_COUPON,
  DEFAULT_TYPING_PLANS,
  TypingPlanDTO,
} from "@/data/typingData";
import { loadRazorpayScript } from "@/lib/razorpayClient";

export default function TypingPlansPage() {
  const [plans, setPlans] = useState<TypingPlanDTO[]>(
    DEFAULT_TYPING_PLANS.filter((p) => p.isActive)
  );
  const [coupon, setCoupon] = useState<CouponDTO | null>(DEFAULT_COUPON);
  const [couponApplied, setCouponApplied] = useState(false);
  const [copied, setCopied] = useState(false);
  const [countdownStr, setCountdownStr] = useState("23:59:59");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(
    null
  );

  // Checkout modal
  const [selectedPlan, setSelectedPlan] = useState<TypingPlanDTO | null>(null);
  const [payMethod, setPayMethod] = useState<"upi" | "razorpay">("upi");
  const [utrNumber, setUtrNumber] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meRes, bootRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/typing/bootstrap"),
        ]);
        if (!active) return;
        if (meRes.ok) {
          const me = (await meRes.json()) as {
            user: { name?: string; email?: string } | null;
          };
          setIsLoggedIn(Boolean(me.user));
          setUserName(me.user?.name || "");
          setUserEmail(me.user?.email || "");
        }
        if (bootRes.ok) {
          const data = (await bootRes.json()) as {
            plans?: TypingPlanDTO[];
            coupon?: CouponDTO | null;
            subscription?: { status?: string } | null;
          };
          if (data.plans?.length) setPlans(data.plans);
          if (data.coupon !== undefined) setCoupon(data.coupon);
          if (data.subscription?.status)
            setSubscriptionStatus(data.subscription.status);
        }
      } catch {
        // Keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Midnight countdown timer
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const target = coupon?.validUntil
        ? new Date(coupon.validUntil)
        : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
      const diff = Math.max(0, target.getTime() - now.getTime());
      const hrs = String(Math.floor(diff / 3600000)).padStart(2, "0");
      const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(
        2,
        "0"
      );
      const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      setCountdownStr(`${hrs}:${mins}:${secs}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [coupon]);

  const handleCopyCoupon = async () => {
    if (!coupon) return;
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const getDiscountedPrice = (basePrice: number) => {
    if (!couponApplied || !coupon || !coupon.isActive) return basePrice;
    return Math.max(
      1,
      Math.round(basePrice * (1 - coupon.discountPercent / 100))
    );
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setErrorMsg("");
    setFeedback("");
    setBusy(true);

    try {
      const res = await fetch("/api/typing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          couponCode: couponApplied && coupon ? coupon.code : "",
          method: payMethod,
          utrNumber: payMethod === "upi" ? utrNumber : "",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        method?: string;
        message?: string;
        orderId?: string;
        amount?: number;
        currency?: string;
        title?: string;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Checkout failed.");
        return;
      }

      if (data.method === "upi") {
        setFeedback(
          data.message || "UPI ID submitted for verification!"
        );
        setSubscriptionStatus("pending_upi");
        setUtrNumber("");
        return;
      }

      if (data.method === "razorpay" && data.orderId) {
        const loaded = await loadRazorpayScript();
        const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
        if (!loaded || !window.Razorpay || !keyId) {
          setErrorMsg(
            "Unable to load Razorpay Checkout right now. Please try again or use Manual UPI QR."
          );
          return;
        }

        const rzp = new window.Razorpay({
          key: keyId,
          amount: data.amount,
          currency: data.currency || "INR",
          name: "Inspire Current Study",
          description: data.title,
          order_id: data.orderId,
          prefill: {
            name: userName || undefined,
            email: userEmail || undefined,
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
              setBusy(false);
              setErrorMsg("Payment cancelled. You can retry anytime.");
            },
          },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const vRes = await fetch("/api/typing/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  planId: selectedPlan.id,
                  ...response,
                }),
              });
              const vData = (await vRes.json().catch(() => ({}))) as {
                error?: string;
              };
              if (vRes.ok) {
                setSubscriptionStatus("active");
                setFeedback("Payment verified! Typing Pro is now active.");
              } else {
                setErrorMsg(
                  vData.error ||
                    "Payment verification failed. Contact support if amount was debited."
                );
              }
            } catch {
              setErrorMsg(
                "Network error verifying payment. Please refresh or contact support."
              );
            }
          },
        });
        rzp.on("payment.failed", (resp) => {
          setBusy(false);
          setErrorMsg(
            resp.error?.description ||
              "Payment failed. Please try again or use Manual UPI QR."
          );
        });
        rzp.open();
      }
    } catch {
      setErrorMsg("Network error during checkout.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      {/* Header */}
      <header className="bg-[var(--sky)] text-white shadow-xs">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-white px-3.5 py-1 shadow-xs"
          >
            <span className="text-sm sm:text-base font-extrabold tracking-tight">
              <span className="text-[#E53935]">Inspire</span>{" "}
              <span className="text-[#111827]">Current</span>{" "}
              <span className="text-[#1B7A2C]">Study</span>
            </span>
          </Link>

          <Link
            href="/typing-test"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Back to Typing Hub
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-soft)] px-3.5 py-1 text-xs font-extrabold text-[var(--primary)]">
            <Crown className="h-3.5 w-3.5" />
            Inspire Typing Pro
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink)]">
            Unlock All Government Exam Typing Tests
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            SSC CGL/CHSL, Railway NTPC, MP Police, UP Police, CPCT &amp; High
            Court exam simulations.
          </p>
        </div>

        {subscriptionStatus === "active" && (
          <div className="mx-auto max-w-xl rounded-2xl border border-[var(--success)] bg-[var(--success-bg)] p-4 text-center text-sm font-bold text-[var(--success)]">
            Your Inspire Typing Pro subscription is ACTIVE! All exam passages
            are unlocked.
          </div>
        )}
        {subscriptionStatus === "pending_upi" && (
          <div className="mx-auto max-w-xl rounded-2xl border border-[var(--amber)] bg-[var(--amber-bg)] p-4 text-center text-sm font-bold text-[var(--amber)]">
            Your UPI payment reference is under Admin review. Access will
            activate shortly.
          </div>
        )}

        {/* Daily Coupon Offer Card */}
        {coupon && coupon.isActive && (
          <div className="mx-auto max-w-3xl rounded-2xl border-2 border-dashed border-[var(--sky)] bg-[var(--surface)] p-5 sm:p-6 sky-shadow">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--amber)]">
                  <Tag className="h-4 w-4" />
                  <span>Daily Coupon Offer · {coupon.discountPercent}% OFF</span>
                </div>
                <p className="text-sm font-bold text-[var(--ink)]">
                  Apply today&apos;s special code to unlock instant discount on
                  all plans!
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] tabular-nums">
                  <Timer className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Valid until midnight: {countdownStr}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2 text-sm font-extrabold tracking-widest text-[var(--primary)] tabular-nums">
                  {coupon.code}
                </div>
                <button
                  type="button"
                  onClick={handleCopyCoupon}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Copied!" : "Copy Code"}
                </button>
                <button
                  type="button"
                  onClick={() => setCouponApplied(true)}
                  disabled={couponApplied}
                  className={`rounded-full px-5 py-2 text-xs font-extrabold transition-colors ${
                    couponApplied
                      ? "bg-[var(--success)] text-white"
                      : "bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white btn-primary-tactile"
                  }`}
                >
                  {couponApplied ? "Coupon Applied ✓" : "Apply Now"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const finalPrice = getDiscountedPrice(plan.price);
            const saveAmt = plan.originalPrice - finalPrice;
            const savePct = Math.round((saveAmt / plan.originalPrice) * 100);
            const blockedByCouponRule =
              coupon?.isActive &&
              coupon.requireCouponBeforeCheckout &&
              !couponApplied;

            return (
              <article
                key={plan.id}
                className={`relative rounded-2xl border bg-[var(--surface)] p-6 sky-shadow flex flex-col justify-between ${
                  plan.isPopular
                    ? "border-2 border-[var(--sky)]"
                    : "border-[var(--border)]"
                }`}
              >
                {plan.discountBadge && (
                  <span
                    className={`absolute -top-3 left-6 rounded-full px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider shadow-xs ${
                      plan.isPopular
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[#0F2940] text-[#FACC15]"
                    }`}
                  >
                    {plan.discountBadge}
                  </span>
                )}

                <div>
                  <h2 className="text-lg font-extrabold text-[var(--ink)] mt-1">
                    {plan.title}
                  </h2>

                  <div className="mt-4 flex items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold tabular-nums text-[var(--primary)]">
                      ₹{finalPrice}
                    </span>
                    <span className="text-sm font-semibold line-through text-[var(--muted)] tabular-nums">
                      ₹{plan.originalPrice}
                    </span>
                    <span className="rounded-full bg-[var(--success-bg)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--success)] tabular-nums">
                      Save ₹{saveAmt} ({savePct}% OFF)
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-[var(--border)] pt-4">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[var(--ink)]"
                      >
                        <Check
                          className="h-4 w-4 text-[var(--success)] shrink-0 mt-0.5"
                          strokeWidth={2.5}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  {blockedByCouponRule ? (
                    <button
                      type="button"
                      onClick={() => setCouponApplied(true)}
                      className="w-full rounded-full border border-[var(--primary)] bg-[var(--surface-soft)] py-2.5 text-xs font-extrabold text-[var(--primary)]"
                    >
                      Apply Coupon First
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan);
                        setFeedback("");
                        setErrorMsg("");
                      }}
                      className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
                    >
                      Buy {plan.title}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Why Choose Inspire Typing Pro? Dark-Navy Highlight Banner */}
        <section className="rounded-2xl bg-[#0F2940] text-white p-6 sm:p-10 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#38B6F2]">
                <ShieldCheck className="h-4 w-4" />
                <span>Why Choose Inspire Typing Pro?</span>
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold">
                Built for 99% Real Exam Accuracy
              </h2>
              <p className="mt-2 text-sm text-white/80 leading-relaxed">
                Exact TCS iON &amp; NTA timer rules, Backspace lock modes, Hindi
                Mangal/Inscript &amp; Kruti Dev readiness, and detailed full/half
                mistake analytics.
              </p>
            </div>
            <Link
              href="/typing-test"
              className="shrink-0 rounded-full bg-[#38B6F2] hover:bg-[#5AC4F6] px-6 py-3 text-sm font-extrabold text-[#0F2940] transition-colors text-center"
            >
              Try Free Demo Test →
            </Link>
          </div>
        </section>
      </main>

      {/* Checkout Modal (Razorpay + Manual UPI UTR Backup) */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2940]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[var(--ink)]">
                  Checkout — {selectedPlan.title}
                </h3>
                <p className="text-xs font-bold text-[var(--primary)] tabular-nums">
                  Payable: ₹{getDiscountedPrice(selectedPlan.price)}
                  {couponApplied && coupon ? ` (${coupon.code} applied)` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!isLoggedIn ? (
              <div className="space-y-3 text-center py-2">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Please sign in on the Home page first so your Typing Pro pass
                  links to your account.
                </p>
                <Link
                  href="/"
                  className="inline-flex rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white"
                >
                  Go to Home &amp; Sign In
                </Link>
              </div>
            ) : feedback ? (
              <div className="rounded-xl bg-[var(--success-bg)] p-4 text-center space-y-2">
                <CheckCircle2 className="h-6 w-6 text-[var(--success)] mx-auto" />
                <p className="text-xs font-bold text-[var(--success)]">
                  {feedback}
                </p>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPayMethod("upi")}
                    className={`rounded-full py-1.5 ${
                      payMethod === "upi"
                        ? "bg-[var(--primary)] text-white"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    Manual UPI / UPI ID
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod("razorpay")}
                    className={`rounded-full py-1.5 ${
                      payMethod === "razorpay"
                        ? "bg-[var(--primary)] text-white"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    Razorpay Online
                  </button>
                </div>

                {payMethod === "upi" ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3.5 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-extrabold text-[var(--primary)]">
                        <QrCode className="h-4 w-4" />
                        <span>
                          Pay ₹{getDiscountedPrice(selectedPlan.price)} via UPI
                        </span>
                      </div>
                      <p className="text-[var(--muted)]">
                        Send ₹{getDiscountedPrice(selectedPlan.price)} via PhonePe
                        / GPay / Paytm and enter your UPI ID / Reference number below
                        for instant admin verification.
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor="utr-input"
                        className="block text-xs font-bold mb-1"
                      >
                        UPI ID / Reference Number
                      </label>
                      <input
                        id="utr-input"
                        type="text"
                        required
                        minLength={8}
                        maxLength={30}
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="e.g. 435612894512"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--muted)]">
                    Click below to open Razorpay Checkout (Card, UPI,
                    Netbanking).
                  </p>
                )}

                {errorMsg && (
                  <p className="text-xs font-semibold text-[var(--danger)]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 py-2.5 text-sm font-bold text-white btn-primary-tactile"
                >
                  {busy
                    ? "Processing..."
                    : payMethod === "upi"
                      ? "Submit UPI ID for Activation"
                      : `Pay ₹${getDiscountedPrice(selectedPlan.price)}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
