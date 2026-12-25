"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, Mail } from "lucide-react";
import { PolicyShell } from "@/components/PolicyShell";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import {
  InstagramIcon,
  TelegramIcon,
  YouTubeIcon,
} from "@/components/SocialPlatformIcon";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function ContactPage() {
  const [lang] = useGlobalLang();
  const isHi = lang === "hi";
  const [supportEmail, setSupportEmail] = useState(
    "Inspirecurrentstudy01@gmail.com"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const resetTurnstile = () => {
    setTurnstileToken("");
    setTurnstileResetKey((k) => k + 1);
  };
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as {
          settings?: { email?: string };
        };
        if (data.settings?.email) setSupportEmail(data.settings.email);
      } catch {
        // Keep default support email
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
        resetTurnstile();
        return;
      }
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Network error while sending message.");
      resetTurnstile();
    } finally {
      setLoading(false);
    }
  };

  return (
    <PolicyShell
      title="Contact Us"
      titleHi="संपर्क करें (Contact Us)"
      subtitle="Reach out for study material queries, payment support, or feedback."
      subtitleHi="अध्ययन सामग्री, पेमेंट सहायता या सुझाव के लिए हमसे संपर्क करें।"
    >
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 flex items-center gap-2.5 text-xs text-[var(--muted)]">
        <Clock className="h-4 w-4 text-[var(--primary)] shrink-0" />
        <span>
          {isHi
            ? "सहायता समय: सोमवार – शनिवार, सुबह 10:00 से शाम 6:00 बजे (IST) · ईमेल का उत्तर आमतौर पर 24 घंटे के भीतर दिया जाता है।"
            : "Support Hours: Mon–Sat, 10:00 AM – 6:00 PM IST · We typically reply to emails within 24 hours."}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pb-4 border-b border-[var(--border)]">
        <a
          href={`mailto:${supportEmail}`}
          className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--sky)]"
        >
          <Mail className="h-4 w-4 text-[var(--primary)] shrink-0" />
          <span className="text-xs font-bold truncate">{supportEmail}</span>
        </a>
        <a
          href="https://t.me/InspireCurrentStudy"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--sky)]"
        >
          <TelegramIcon className="h-4 w-4 text-[#0088CC] shrink-0" />
          <span className="text-xs font-bold">Telegram Channel</span>
        </a>
        <a
          href="https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--sky)]"
        >
          <YouTubeIcon className="h-4 w-4 text-[#FF0000] shrink-0" />
          <span className="text-xs font-bold">YouTube (@ics72)</span>
        </a>
        <a
          href="https://www.instagram.com/inspire_current_study01/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--sky)]"
        >
          <InstagramIcon className="h-4 w-4 text-[#E1306C] shrink-0" />
          <span className="text-xs font-bold">Instagram</span>
        </a>
      </div>

      {sent ? (
        <div className="rounded-xl bg-[var(--success-bg)] p-4 flex items-center gap-2.5 text-[var(--success)] font-bold">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Thank you! Your message has been sent to our team.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-bold mb-1"
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-[var(--sky)] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-bold mb-1"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-[var(--sky)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="block text-xs font-bold mb-1"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-[var(--sky)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-bold mb-1"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-[var(--sky)] focus:outline-none"
            />
          </div>

          <TurnstileWidget
            onToken={setTurnstileToken}
            resetKey={turnstileResetKey}
            lang={lang}
          />

          {error && (
            <p className="text-xs font-semibold text-[var(--danger)]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 px-6 py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
          >
            {loading
              ? isHi
                ? "भेजा जा रहा है..."
                : "Sending..."
              : isHi
                ? "संदेश भेजें"
                : "Send Message"}
          </button>
        </form>
      )}
    </PolicyShell>
  );
}
