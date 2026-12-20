"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { Language } from "@/data/mockContent";

interface SubscribeBandProps {
  lang: Language;
  onNotify: (message: string, tone?: "info" | "success") => void;
}

export function SubscribeBand({ lang, onNotify }: SubscribeBandProps) {
  const [contact, setContact] = useState("");
  const [error, setError] = useState("");
  const [subscribedValue, setSubscribedValue] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const isPhone = /^(\+91[\s-]?)?[6-9]\d{9}$/.test(val.replace(/\s+/g, ""));

    if (!isEmail && !isPhone) {
      setError(
        lang === "hi"
          ? "कृपया मान्य 10-अंकीय WhatsApp नंबर या ईमेल पता दर्ज करें।"
          : "Please enter a valid 10-digit WhatsApp number or email address."
      );
      return;
    }

    setError("");
    setSubscribedValue(val);
    setContact("");
    onNotify("Daily PDF alert subscription confirmed!", "success");
  };

  return (
    <section
      id="join"
      aria-labelledby="subscribe-heading"
      className="border-b border-[var(--hairline)] bg-[var(--bg)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Daily PDF Dispatch</span>
            </div>
            <h2
              id="subscribe-heading"
              className="mt-1.5 font-hindi text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]"
            >
              {lang === "hi"
                ? "रोज़ का अपडेट सीधे पाएं"
                : "Get Daily Current Affairs Directly"}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              {lang === "hi"
                ? "WhatsApp नंबर या ईमेल डालें और हर सुबह Current Affairs PDF का अलर्ट पाएं।"
                : "Enter your WhatsApp number or email to receive morning Current Affairs PDF alerts."}
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            {subscribedValue ? (
              <div className="flex items-center justify-between gap-3 border border-[var(--success)] bg-[var(--success-wash)] px-4 py-3 text-sm text-[var(--ink)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[var(--success)]"
                    strokeWidth={2}
                  />
                  <span className="truncate font-semibold">
                    {lang === "hi"
                      ? `अलर्ट सक्रिय: ${subscribedValue}`
                      : `Subscribed: ${subscribedValue}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSubscribedValue(null)}
                  className="shrink-0 text-xs font-bold text-[var(--accent)] hover:underline"
                >
                  Change
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="daily-alert-input" className="sr-only">
                  WhatsApp number or email address
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="daily-alert-input"
                    type="text"
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder={
                      lang === "hi"
                        ? "9876543210 या email@example.com"
                        : "9876543210 or email@example.com"
                    }
                    className="flex-1 border border-[var(--hairline)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-ink)] hover:opacity-90 transition-opacity shrink-0"
                  >
                    Subscribe
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
                {error && (
                  <p className="mt-1.5 text-xs font-medium text-[var(--danger)]">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
