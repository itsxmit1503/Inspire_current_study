"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Language } from "@/data/mockContent";
import { TurnstileWidget } from "@/components/TurnstileWidget";

interface SubscribeBandProps {
  lang: Language;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

export function SubscribeBand({ lang, onNotify }: SubscribeBandProps) {
  const [contact, setContact] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const resetTurnstile = () => {
    setTurnstileToken("");
    setTurnstileResetKey((k) => k + 1);
  };
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [subscribedValue, setSubscribedValue] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const isPhone = /^(\+91[\s-]?)?[6-9]\d{9}$/.test(val.replace(/\s+/g, ""));

    if (!isEmail && !isPhone) {
      setError(
        lang === "hi"
          ? "कृपया मान्य 10-अंकीय WhatsApp नंबर या ईमेल दर्ज करें।"
          : "Please enter a valid 10-digit WhatsApp number or email."
      );
      return;
    }

    if (!showCaptcha) {
      setShowCaptcha(true);
      setError(
        lang === "hi"
          ? "कृपया नीचे सुरक्षा जाँच पूरी करें और पुनः Subscribe दबाएँ।"
          : "Please complete the security check below and click Subscribe again."
      );
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: val,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Subscription failed.");
        resetTurnstile();
        return;
      }
      setSubscribedValue(val);
      setContact("");
      onNotify("Daily update subscription confirmed!", "success");
    } catch {
      setError("Network error. Please try again.");
      resetTurnstile();
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="join" aria-labelledby="subscribe-heading" className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 text-center sky-shadow">
          <h2
            id="subscribe-heading"
            className="font-hindi text-2xl sm:text-3xl font-extrabold text-[var(--ink)]"
          >
            {lang === "hi" ? "रोज़ का अपडेट पाएं" : "Get Daily PDF Updates"}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] max-w-md mx-auto">
            {lang === "hi"
              ? "WhatsApp नंबर या ईमेल डालें और हर सुबह Current Affairs PDF का सीधा अपडेट पाएं।"
              : "Enter your WhatsApp number or email to receive morning Current Affairs PDF alerts."}
          </p>

          {subscribedValue ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--success-bg)] px-5 py-2.5 text-sm font-bold text-[var(--success)]">
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
              <span>Subscribed: {subscribedValue}</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 mx-auto max-w-md"
            >
              <label htmlFor="subscribe-input" className="sr-only">
                WhatsApp number or Email
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="subscribe-input"
                  type="text"
                  value={contact}
                  onFocus={() => setShowCaptcha(true)}
                  onChange={(e) => {
                    setContact(e.target.value);
                    if (!showCaptcha) setShowCaptcha(true);
                    if (error) setError("");
                  }}
                  placeholder={
                    lang === "hi"
                      ? "WhatsApp नंबर या ईमेल दर्ज करें..."
                      : "Enter WhatsApp number or email..."
                  }
                  className="flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--sky)] focus:outline-none"
                />
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileTap={{ scale: 0.96 }}
                  className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 px-6 py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors shrink-0"
                >
                  <span>{loading ? "..." : "Subscribe"}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2}
                  />
                </motion.button>
              </div>
              {showCaptcha && (
                <TurnstileWidget
                  onToken={setTurnstileToken}
                  resetKey={turnstileResetKey}
                  lang={lang}
                />
              )}
              {error && (
                <p className="mt-2 text-xs font-medium text-[var(--danger)]">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
