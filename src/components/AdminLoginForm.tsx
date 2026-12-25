"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { TurnstileWidget } from "@/components/TurnstileWidget";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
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
        ok?: boolean;
        error?: string;
        requiresTotp?: boolean;
      };
      if (data.requiresTotp) {
        setRequiresTotp(true);
        setError(data.error || "Enter your 6-digit authenticator code.");
        resetTurnstile();
        return;
      }
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid administrator credentials.");
        resetTurnstile();
        return;
      }
      setPassword("");
      setTotpCode("");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      resetTurnstile();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-md border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-4">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#0284C7] text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-[#0F172A]">
              Inspire Current Study — Admin Sign In
            </h1>
            <p className="text-xs text-[#64748B]">
              Authorized administrator access only
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-login-email"
              className="mb-1 block text-xs font-semibold text-[#334155]"
            >
              Admin Email
            </label>
            <div className="flex items-center rounded-md border border-[#CBD5E1] bg-white px-3 focus-within:border-[#0284C7]">
              <Mail className="h-4 w-4 text-[#64748B] shrink-0" />
              <input
                id="admin-login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@inspirecurrentstudy.in"
                className="w-full bg-transparent px-2.5 py-2 text-sm text-[#0F172A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-login-password"
              className="mb-1 block text-xs font-semibold text-[#334155]"
            >
              Password
            </label>
            <div className="flex items-center rounded-md border border-[#CBD5E1] bg-white px-3 focus-within:border-[#0284C7]">
              <Lock className="h-4 w-4 text-[#64748B] shrink-0" />
              <input
                id="admin-login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent px-2.5 py-2 text-sm text-[#0F172A] focus:outline-none"
              />
            </div>
          </div>

          {requiresTotp && (
            <div>
              <label
                htmlFor="admin-login-totp"
                className="mb-1 block text-xs font-semibold text-[#334155]"
              >
                6-Digit Authenticator Code (2FA)
              </label>
              <div className="flex items-center rounded-md border border-[#0284C7] bg-white px-3">
                <KeyRound className="h-4 w-4 text-[#0284C7] shrink-0" />
                <input
                  id="admin-login-totp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) =>
                    setTotpCode(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="000000"
                  className="w-full bg-transparent px-2.5 py-2 font-mono text-sm font-semibold tracking-widest text-[#0F172A] focus:outline-none"
                />
              </div>
            </div>
          )}

          <TurnstileWidget
            onToken={setTurnstileToken}
            resetKey={turnstileResetKey}
          />

          {error && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || waitingForTurnstile}
            className="w-full rounded-md bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {loading
              ? "Verifying..."
              : waitingForTurnstile
                ? "Verifying security check..."
              : requiresTotp
                ? "Verify 2FA & Open Console"
                : "Sign In to Admin Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
