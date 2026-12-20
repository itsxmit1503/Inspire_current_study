"use client";

import React, { useEffect, useRef, useState } from "react";
import { Lock, LogIn, Mail, UserCheck, X } from "lucide-react";
import { Language } from "@/data/mockContent";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  pendingItemLabel?: string | null;
  onLoginSuccess: () => void;
}

export function LoginModal({
  open,
  onClose,
  lang,
  pendingItemLabel,
  onLoginSuccess,
}: LoginModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idTrimmed = identifier.trim();
    if (!idTrimmed || password.length < 4) {
      setError(
        lang === "hi"
          ? "कृपया मान्य फ़ोन/ईमेल और कम से कम 4 अक्षरों का पासवर्ड दर्ज करें।"
          : "Please enter a valid phone/email and a password of at least 4 characters."
      );
      return;
    }
    setError("");
    setIdentifier("");
    setPassword("");
    onLoginSuccess();
    onClose();
  };

  const handleGuestPreview = () => {
    setError("");
    onLoginSuccess();
    onClose();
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
            {lang === "hi"
              ? "लॉगिन / रजिस्टर करें"
              : "Student Login / Register"}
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
        {pendingItemLabel ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)]">
            {lang === "hi"
              ? `"${pendingItemLabel}" डाउनलोड / खरीदने के लिए लॉगिन करें:`
              : `Sign in to download or purchase "${pendingItemLabel}":`}
          </div>
        ) : (
          <p className="text-xs text-[var(--muted)]">
            {lang === "hi"
              ? "अपने ई-बुक्स, सेव किए गए नोट्स और PDF डाउनलोड को एक्सेस करने के लिए साइन इन करें।"
              : "Sign in to access your e-books, saved notes, and PDF downloads."}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <div>
            <label
              htmlFor="login-identifier"
              className="block text-xs font-bold text-[var(--ink)] mb-1.5"
            >
              {lang === "hi" ? "फ़ोन नंबर या ईमेल" : "Phone Number or Email"}
            </label>
            <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
              <Mail
                className="h-4 w-4 text-[var(--muted)] shrink-0"
                strokeWidth={1.75}
              />
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError("");
                }}
                placeholder="student@example.com / 98XXXXXXXX"
                className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-bold text-[var(--ink)] mb-1.5"
            >
              {lang === "hi" ? "पासवर्ड" : "Password"}
            </label>
            <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 focus-within:border-[var(--sky)]">
              <Lock
                className="h-4 w-4 text-[var(--muted)] shrink-0"
                strokeWidth={1.75}
              />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="••••••••"
                className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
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
            className="w-full rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] py-2.5 text-sm font-bold text-white btn-primary-tactile transition-colors"
          >
            {lang === "hi" ? "लॉगिन करें" : "Sign In"}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[var(--border)]" />
          <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase text-[var(--muted)]">
            {lang === "hi" ? "या" : "or"}
          </span>
          <div className="flex-grow border-t border-[var(--border)]" />
        </div>

        <button
          type="button"
          onClick={handleGuestPreview}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] hover:border-[var(--sky)] py-2.5 text-xs font-bold text-[var(--ink)] transition-colors"
        >
          <UserCheck className="h-4 w-4 text-[var(--primary)]" strokeWidth={2} />
          {lang === "hi"
            ? "Guest Preview के रूप में जारी रखें"
            : "Continue as Guest Preview"}
        </button>
      </div>
    </dialog>
  );
}
