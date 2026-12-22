"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, LogOut, ShieldCheck, ShieldOff } from "lucide-react";

interface SecurityStatus {
  email: string;
  isTotpEnabled: boolean;
  tokenVersion: number;
}

export default function AdminSecurityPage() {
  const [status, setStatus] = useState<SecurityStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [code, setCode] = useState("");
  const [disableCode, setDisableCode] = useState("");

  const fetchStatus = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/security", { cache: "no-store" });
      if (res.status === 401) {
        setStatus(null);
        setError("Admin session required. Sign in again from the main site.");
        return;
      }
      const data = (await res.json()) as SecurityStatus & { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to load security settings.");
        return;
      }
      setStatus(data);
    } catch {
      setError("Network error while loading security settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/security", { cache: "no-store" });
        if (cancelled) return;
        if (res.status === 401) {
          setStatus(null);
          setError("Admin session required. Sign in again from the main site.");
          return;
        }
        const data = (await res.json()) as SecurityStatus & { error?: string };
        if (!res.ok) {
          setError(data.error || "Unable to load security settings.");
          return;
        }
        setStatus(data);
      } catch {
        if (!cancelled) setError("Network error while loading security settings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleStartSetup = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setup" }),
      });
      const data = (await res.json()) as {
        qrCodeDataUrl?: string;
        manualKey?: string;
        error?: string;
      };
      if (!res.ok || !data.qrCodeDataUrl) {
        setError(data.error || "Failed to generate 2FA QR code.");
        return;
      }
      setQrCodeDataUrl(data.qrCodeDataUrl);
      setManualKey(data.manualKey || "");
      setCode("");
    } catch {
      setError("Network error generating QR code.");
    } finally {
      setBusy(false);
    }
  };

  const handleEnableTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "enable", code: code.trim() }),
      });
      const data = (await res.json()) as {
        isTotpEnabled?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Failed to verify 6-digit code.");
        return;
      }
      setQrCodeDataUrl("");
      setManualKey("");
      setCode("");
      setMessage(data.message || "2FA enabled.");
      await fetchStatus();
    } catch {
      setError("Network error enabling 2FA.");
    } finally {
      setBusy(false);
    }
  };

  const handleDisableTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disable", code: disableCode.trim() }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to disable 2FA.");
        return;
      }
      setDisableCode("");
      setMessage(data.message || "2FA disabled.");
      await fetchStatus();
    } catch {
      setError("Network error disabling 2FA.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogoutAll = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout_all" }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to revoke sessions.");
        return;
      }
      setStatus(null);
      setMessage(data.message || "All devices logged out. Sign in again.");
    } catch {
      setError("Network error revoking sessions.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Admin
            </Link>
            <h1 className="text-base font-semibold tracking-tight text-[#0F172A]">
              Admin Security &amp; 2FA
            </h1>
          </div>
          {status && (
            <span className="font-mono text-xs text-[#64748B]">
              {status.email}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6">
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-md border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
            Loading security settings...
          </div>
        ) : !status ? (
          <div className="rounded-md border border-[#E2E8F0] bg-white p-6 space-y-3">
            <p className="text-sm text-[#475569]">
              Your admin session is inactive or revoked.
            </p>
            <Link
              href="/"
              className="inline-flex items-center rounded-md bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1]"
            >
              Go to Home &amp; Sign In
            </Link>
          </div>
        ) : (
          <>
            <section className="rounded-md border border-[#E2E8F0] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div className="flex items-center gap-2.5">
                  {status.isTotpEnabled ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <KeyRound className="h-5 w-5 text-[#0284C7]" />
                  )}
                  <div>
                    <h2 className="text-sm font-semibold text-[#0F172A]">
                      Authenticator App (TOTP 2FA)
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {status.isTotpEnabled
                        ? "Enabled — 6-digit code required on every admin login."
                        : "Disabled — enable TOTP 2FA to protect admin access."}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium ${
                    status.isTotpEnabled
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                >
                  {status.isTotpEnabled ? "2FA ACTIVE" : "2FA OFF"}
                </span>
              </div>

              {!status.isTotpEnabled && !qrCodeDataUrl && (
                <div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleStartSetup}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Generate 2FA QR Code
                  </button>
                </div>
              )}

              {qrCodeDataUrl && (
                <div className="grid gap-5 pt-2 sm:grid-cols-[200px_1fr]">
                  <div className="flex flex-col items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrCodeDataUrl}
                      alt="Admin 2FA QR Code"
                      className="h-44 w-44"
                    />
                  </div>
                  <form onSubmit={handleEnableTotp} className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-[#0F172A]">
                        1. Scan this QR code in Google Authenticator, Authy, or 1Password.
                      </p>
                      {manualKey && (
                        <p className="mt-1.5 text-xs text-[#475569]">
                          Manual key:{" "}
                          <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] text-[#0F172A]">
                            {manualKey}
                          </code>
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="totp-enable-code"
                        className="mb-1 block text-xs font-medium text-[#475569]"
                      >
                        2. Enter the 6-digit verification code
                      </label>
                      <input
                        id="totp-enable-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="000000"
                        className="w-48 rounded-md border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm tracking-widest text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={busy || code.length !== 6}
                        className="rounded-md bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
                      >
                        Verify &amp; Enable 2FA
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setQrCodeDataUrl("");
                          setManualKey("");
                          setCode("");
                        }}
                        className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {status.isTotpEnabled && (
                <form
                  onSubmit={handleDisableTotp}
                  className="flex flex-wrap items-end gap-3 pt-1"
                >
                  <div>
                    <label
                      htmlFor="totp-disable-code"
                      className="mb-1 block text-xs font-medium text-[#475569]"
                    >
                      Enter current 6-digit code to disable 2FA
                    </label>
                    <input
                      id="totp-disable-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={disableCode}
                      onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="000000"
                      className="w-44 rounded-md border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm tracking-widest text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy || disableCode.length !== 6}
                    className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <ShieldOff className="h-3.5 w-3.5" />
                    Disable 2FA
                  </button>
                </form>
              )}
            </section>

            <section className="rounded-md border border-[#E2E8F0] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    Active Sessions &amp; Token Revocation
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Current token version:{" "}
                    <span className="font-mono font-semibold text-[#0F172A]">
                      v{status.tokenVersion}
                    </span>
                    . Revoking increments the version and invalidates every existing admin session immediately.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLogoutAll}
                  className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout all devices
                </button>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
