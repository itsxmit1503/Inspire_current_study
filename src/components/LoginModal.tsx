"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, KeyRound, Lock, LogIn, Mail, Phone, RotateCw, User, X } from "lucide-react";
import { Language } from "@/data/mockContent";
import { TurnstileWidget } from "@/components/TurnstileWidget";

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  role: "user" | "admin";
}

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  pendingItemLabel?: string | null;
  onAuthSuccess: (user: AuthUser) => void;
}

export function LoginModal({
  open,
  onClose,
  lang,
  pendingItemLabel,
  onAuthSuccess,
}: LoginModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<
    "login" | "register" | "otp" | "forgot" | "reset" | "reset_success"
  >("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const hasTurnstile = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const waitingForTurnstile = hasTurnstile && !turnstileToken;
  const resetTurnstile = () => {
    setTurnstileToken("");
    setTurnstileResetKey((k) => k + 1);
  };
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCloseEvent = () => {
      setError("");
      setInfo("");
      onClose();
    };
    dialog.addEventListener("close", onCloseEvent);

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
      dialog.removeEventListener("close", onCloseEvent);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          totpCode: requiresTotp && totpCode ? totpCode : undefined,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: AuthUser;
        requiresTotp?: boolean;
      };
      if (data.requiresTotp) {
        setRequiresTotp(true);
        setError(data.error || "Enter your 6-digit authenticator code.");
        resetTurnstile();
        return;
      }
      if (!res.ok || !data.user) {
        setError(data.error || "Sign in failed.");
        resetTurnstile();
        return;
      }
      setPassword("");
      setTotpCode("");
      setRequiresTotp(false);
      onAuthSuccess(data.user);
      onClose();
    } catch {
      setError("Network error while signing in.");
      resetTurnstile();
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone.trim() || undefined,
          password,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "Could not send OTP.");
        resetTurnstile();
        return;
      }
      setInfo(data.message || "6-digit OTP sent to your email.");
      setResendCooldown(60);
      resetTurnstile();
      setMode("otp");
    } catch {
      setError("Network error while sending OTP.");
      resetTurnstile();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "Could not resend OTP.");
        return;
      }
      setInfo(data.message || "A new 6-digit OTP has been sent.");
      setResendCooldown(60);
    } catch {
      setError("Network error while resending OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "Unable to send reset code.");
        resetTurnstile();
        return;
      }
      setInfo(
        data.message ||
          "If an account exists for this email, a 6-digit reset code has been sent."
      );
      setResetCode("");
      setNewPassword("");
      setConfirmPassword("");
      resetTurnstile();
      setMode("reset");
    } catch {
      setError("Network error while requesting password reset.");
      resetTurnstile();
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (newPassword !== confirmPassword) {
      setError(
        lang === "hi"
          ? "दोनों पासवर्ड मेल नहीं खाते।"
          : "Passwords do not match."
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code: resetCode.trim(),
          newPassword,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "Failed to reset password.");
        return;
      }
      setResetCode("");
      setNewPassword("");
      setConfirmPassword("");
      setPassword("");
      setInfo(
        data.message ||
          "Password updated successfully. You can now sign in."
      );
      setMode("reset_success");
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; user?: AuthUser };
      if (!res.ok || !data.user) {
        setError(data.error || "OTP verification failed.");
        resetTurnstile();
        return;
      }
      setPassword("");
      setOtp("");
      onAuthSuccess(data.user);
      onClose();
    } catch {
      setError("Network error while verifying OTP.");
      resetTurnstile();
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="login-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[var(--border)] p-0 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4 bg-[var(--surface-soft)]/60">
        <div className="flex items-center gap-2">
          <LogIn className="h-4 w-4 text-[var(--primary)]" strokeWidth={2} />
          <h2
            id="login-modal-title"
            className="text-base font-extrabold text-[var(--ink)]"
          >
            {mode === "login"
              ? lang === "hi"
                ? "लॉगिन करें"
                : "Student / Admin Sign In"
              : mode === "register"
                ? lang === "hi"
                  ? "नया खाता बनाएं (Email OTP)"
                  : "Create Account (Email OTP)"
                : mode === "otp"
                  ? lang === "hi"
                    ? "6-अंकीय OTP सत्यापित करें"
                    : "Verify 6-Digit Email OTP"
                  : mode === "forgot"
                    ? lang === "hi"
                      ? "पासवर्ड रीसेट करें"
                      : "Forgot Password"
                    : mode === "reset"
                      ? lang === "hi"
                        ? "नया पासवर्ड सेट करें"
                        : "Enter Reset Code"
                      : lang === "hi"
                        ? "पासवर्ड अपडेट हो गया"
                        : "Password Reset Complete"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {pendingItemLabel && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)]">
            {lang === "hi"
              ? `"${pendingItemLabel}" खरीदने / डाउनलोड करने के लिए साइन इन करें:`
              : `Sign in to purchase or download "${pendingItemLabel}":`}
          </div>
        )}

        {(mode === "login" || mode === "register") && (
          <div className="grid grid-cols-2 rounded-full border border-[var(--border)] bg-[var(--bg)] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setTurnstileToken("");
                setRequiresTotp(false);
                setTotpCode("");
              }}
              className={`rounded-full py-1.5 transition-colors ${
                mode === "login"
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--muted)]"
              }`}
            >
              {lang === "hi" ? "लॉगिन" : "Sign In"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setTurnstileToken("");
                setRequiresTotp(false);
                setTotpCode("");
              }}
              className={`rounded-full py-1.5 transition-colors ${
                mode === "register"
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--muted)]"
              }`}
            >
              {lang === "hi" ? "रजिस्टर (OTP)" : "Register (OTP)"}
            </button>
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-3.5">
            <div>
              <label
                htmlFor="auth-login-email"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                Email
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Mail className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-login-pass"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                {lang === "hi" ? "पासवर्ड" : "Password"}
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Lock className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-login-pass"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
              <div className="mt-1.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setInfo("");
                    setTurnstileToken("");
                    setRequiresTotp(false);
                    setTotpCode("");
                    setMode("forgot");
                  }}
                  className="text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  {lang === "hi" ? "पासवर्ड भूल गए?" : "Forgot Password?"}
                </button>
              </div>
            </div>

            {requiresTotp && (
              <div>
                <label
                  htmlFor="auth-login-totp"
                  className="block text-xs font-bold text-[var(--ink)] mb-1"
                >
                  {lang === "hi"
                    ? "6-अंकीय ऑथेंटिकेटर कोड (2FA)"
                    : "6-Digit Authenticator Code (2FA)"}
                </label>
                <div className="flex items-center rounded-xl border border-[var(--sky)] bg-[var(--bg)] px-3">
                  <KeyRound className="h-4 w-4 text-[var(--sky)] shrink-0" />
                  <input
                    id="auth-login-totp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) =>
                      setTotpCode(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="000000"
                    className="w-full bg-transparent px-2.5 py-2.5 text-sm font-bold tracking-widest tabular-nums text-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <TurnstileWidget
              onToken={setTurnstileToken}
              resetKey={turnstileResetKey}
              lang={lang}
            />

            {error && (
              <p className="text-xs font-semibold text-[var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || waitingForTurnstile}
              className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
            >
              {loading
                ? "..."
                : waitingForTurnstile
                  ? lang === "hi"
                    ? "सुरक्षा जाँच हो रही है..."
                    : "Verifying security..."
                  : lang === "hi"
                    ? "साइन इन करें"
                    : "Sign In"}
            </button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleSendOtp} noValidate className="space-y-3">
            <div>
              <label
                htmlFor="auth-reg-name"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                {lang === "hi" ? "पूरा नाम" : "Full Name"}
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <User className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Amit Sharma"
                  className="w-full bg-transparent px-2.5 py-2 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-reg-email"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                Email (for 6-digit OTP)
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Mail className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-transparent px-2.5 py-2 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-reg-phone"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                {lang === "hi" ? "फ़ोन नंबर (वैकल्पिक)" : "Phone (Optional)"}
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Phone className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-transparent px-2.5 py-2 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-reg-pass"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                {lang === "hi"
                  ? "पासवर्ड (कम से कम 8 अक्षर)"
                  : "Password (min 8 chars)"}
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Lock className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-reg-pass"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent px-2.5 py-2 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <TurnstileWidget
              onToken={setTurnstileToken}
              resetKey={turnstileResetKey}
              lang={lang}
            />

            {error && (
              <p className="text-xs font-semibold text-[var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || waitingForTurnstile}
              className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
            >
              {loading
                ? "..."
                : waitingForTurnstile
                  ? lang === "hi"
                    ? "सुरक्षा जाँच हो रही है..."
                    : "Verifying security..."
                  : lang === "hi"
                    ? "ईमेल OTP भेजें"
                    : "Send Email OTP"}
            </button>
          </form>
        )}

        {mode === "otp" && (
          <form onSubmit={handleVerifyOtp} noValidate className="space-y-3.5">
            {info && (
              <p className="rounded-xl bg-[var(--success-bg)] px-3 py-2 text-xs font-semibold text-[var(--success)]">
                {info}
              </p>
            )}
            <div>
              <label
                htmlFor="auth-otp-input"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                6-Digit OTP ({email})
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <KeyRound className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full bg-transparent px-2.5 py-2.5 text-sm font-bold tracking-widest tabular-nums text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <TurnstileWidget
              onToken={setTurnstileToken}
              resetKey={turnstileResetKey}
              lang={lang}
            />

            {error && (
              <p className="text-xs font-semibold text-[var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || waitingForTurnstile}
              className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
            >
              {loading
                ? "..."
                : waitingForTurnstile
                  ? lang === "hi"
                    ? "सुरक्षा जाँच हो रही है..."
                    : "Verifying security..."
                  : lang === "hi"
                    ? "OTP सत्यापित करें"
                    : "Verify & Activate"}
            </button>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || loading}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline disabled:opacity-50 disabled:no-underline"
              >
                <RotateCw className="h-3.5 w-3.5" />
                {resendCooldown > 0
                  ? lang === "hi"
                    ? `कोड दोबारा भेजें (${resendCooldown}s)`
                    : `Resend Code (${resendCooldown}s)`
                  : lang === "hi"
                    ? "कोड दोबारा भेजें"
                    : "Resend Code"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setInfo("");
                  setMode("register");
                }}
                className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
              >
                ← Back
              </button>
            </div>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgotPassword} noValidate className="space-y-3.5">
            <p className="text-xs text-[var(--muted)]">
              {lang === "hi"
                ? "अपना पंजीकृत ईमेल दर्ज करें। हम पासवर्ड रीसेट करने के लिए 6-अंकीय कोड भेजेंगे।"
                : "Enter your registered email address and we will send a 6-digit password reset code."}
            </p>
            <div>
              <label
                htmlFor="auth-forgot-email"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                Email
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Mail className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-forgot-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <TurnstileWidget
              onToken={setTurnstileToken}
              resetKey={turnstileResetKey}
              lang={lang}
            />

            {error && (
              <p className="text-xs font-semibold text-[var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || waitingForTurnstile}
              className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
            >
              {loading
                ? "..."
                : waitingForTurnstile
                  ? lang === "hi"
                    ? "सुरक्षा जाँच हो रही है..."
                    : "Verifying security..."
                  : lang === "hi"
                    ? "रीसेट कोड भेजें"
                    : "Send Reset Code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setInfo("");
                setTurnstileToken("");
                setMode("login");
              }}
              className="w-full text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              ← {lang === "hi" ? "लॉगिन पर वापस जाएं" : "Back to Sign In"}
            </button>
          </form>
        )}

        {mode === "reset" && (
          <form onSubmit={handleResetPassword} noValidate className="space-y-3">
            {info && (
              <p className="rounded-xl bg-[var(--success-bg)] px-3 py-2 text-xs font-semibold text-[var(--success)]">
                {info}
              </p>
            )}
            <div>
              <label
                htmlFor="auth-reset-code"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                {lang === "hi" ? "6-अंकीय रीसेट कोड" : "6-Digit Reset Code"} ({email})
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <KeyRound className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-reset-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full bg-transparent px-2.5 py-2 text-sm font-bold tracking-widest tabular-nums text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-reset-newpass"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                {lang === "hi"
                  ? "नया पासवर्ड (कम से कम 8 अक्षर)"
                  : "New Password (min 8 chars)"}
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Lock className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-reset-newpass"
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent px-2.5 py-2 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-reset-confirmpass"
                className="block text-xs font-bold text-[var(--ink)] mb-1"
              >
                {lang === "hi" ? "पासवर्ड की पुष्टि करें" : "Confirm New Password"}
              </label>
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
                <Lock className="h-4 w-4 text-[var(--muted)] shrink-0" />
                <input
                  id="auth-reset-confirmpass"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent px-2.5 py-2 text-sm text-[var(--ink)] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-semibold text-[var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
            >
              {loading
                ? "..."
                : lang === "hi"
                  ? "पासवर्ड रीसेट करें"
                  : "Update Password"}
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setInfo("");
                setTurnstileToken("");
                setMode("forgot");
              }}
              className="w-full text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              ← {lang === "hi" ? "ईमेल बदलें / दोबारा भेजें" : "Change Email / Request New Code"}
            </button>
          </form>
        )}

        {mode === "reset_success" && (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success)]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-[var(--ink)]">
                {lang === "hi"
                  ? "पासवर्ड सफलतापूर्वक बदल गया!"
                  : "Password Updated Successfully!"}
              </p>
              <p className="text-xs text-[var(--muted)]">
                {info ||
                  (lang === "hi"
                    ? "अब आप अपने नए पासवर्ड से साइन इन कर सकते हैं।"
                    : "You can now sign in using your new password.")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setError("");
                setInfo("");
                setTurnstileToken("");
                setMode("login");
              }}
              className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
            >
              {lang === "hi" ? "साइन इन पर जाएं" : "Return to Sign In"}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
