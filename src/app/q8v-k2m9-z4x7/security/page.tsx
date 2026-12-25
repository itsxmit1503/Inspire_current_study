"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { useGlobalLang } from "@/lib/useGlobalLang";
import { ADMIN_SPOTLIGHT_TOURS } from "@/lib/adminSpotlightData";
import { AdminSpotlightTour } from "@/components/AdminSpotlightTour";

interface SecurityStatus {
  email: string;
  isTotpEnabled: boolean;
  tokenVersion: number;
}

export default function AdminSecurityPage() {
  const router = useRouter();
  const [status, setStatus] = useState<SecurityStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [manualKey, setManualKey] = useState("");
  const [code, setCode] = useState("");
  const [disableCode, setDisableCode] = useState("");

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwTotpCode, setPwTotpCode] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState("");
  const [showLogoutAllModal, setShowLogoutAllModal] = useState(false);
  const [logoutAllBusy, setLogoutAllBusy] = useState(false);
  const [lang, toggleLang] = useGlobalLang();
  const [spotlightOpen, setSpotlightOpen] = useState(false);

  const fetchStatus = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/security", { cache: "no-store" });
      if (res.status === 401) {
        setStatus(null);
        setError("Admin session required. Sign in again.");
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
          setError("Admin session required. Sign in again.");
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
      const res = await fetch("/api/admin/logout-all", {
        method: "POST",
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to revoke sessions.");
        return;
      }
      setStatus(null);
      router.push("/q8v-k2m9-z4x7");
      router.refresh();
    } catch {
      setError("Network error revoking sessions.");
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    setMessage("");
    if (newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword === currentPassword) {
      setPwError("New password must be different from current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New password and confirm password do not match.");
      return;
    }

    setPwBusy(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
          totpCode: status?.isTotpEnabled ? pwTotpCode.trim() : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (res.status === 401) {
        router.push("/q8v-k2m9-z4x7");
        router.refresh();
        return;
      }
      if (!res.ok || !data.ok) {
        setPwError(data.error || "Failed to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwTotpCode("");
      setShowLogoutAllModal(true);
    } catch {
      setPwError("Network error while updating password.");
    } finally {
      setPwBusy(false);
    }
  };

  const handleModalLogoutAll = async () => {
    setLogoutAllBusy(true);
    try {
      const res = await fetch("/api/admin/logout-all", { method: "POST" });
      if (res.ok) {
        setShowLogoutAllModal(false);
        router.push("/q8v-k2m9-z4x7");
        router.refresh();
        return;
      }
      setError("Failed to log out from all devices.");
      setShowLogoutAllModal(false);
    } catch {
      setError("Network error logging out from all devices.");
      setShowLogoutAllModal(false);
    } finally {
      setLogoutAllBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/q8v-k2m9-z4x7"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Admin
            </Link>
            <h1 className="text-base font-semibold tracking-tight text-[#0F172A]">
              Admin Security, Password &amp; 2FA
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            {status && (
              <span className="hidden sm:inline font-mono text-xs text-[#64748B]">
                {status.email}
              </span>
            )}
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between Hindi and English"
              className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-extrabold tracking-tight"
            >
              <span className={lang === "hi" ? "text-[#0284C7]" : "text-[#64748B]"}>
                हिं
              </span>
              <span className="mx-1 text-[#CBD5E1]">|</span>
              <span className={lang === "en" ? "text-[#0284C7]" : "text-[#64748B]"}>
                EN
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#0284C7] hover:bg-[#0369A1] px-3 py-1 text-xs font-extrabold text-white transition-colors"
            >
              {lang === "hi" ? "टूर शुरू करें" : "Start Tour"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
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
              href="/q8v-k2m9-z4x7"
              className="inline-flex items-center rounded-md bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1]"
            >
              Sign In to Admin Console
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-2">
              {/* 2FA (TOTP) Section */}
              <section
                data-tour="security-totp"
                className="rounded-md border border-[#E2E8F0] bg-white p-5 space-y-4"
              >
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
                  <div className="space-y-4 pt-1">
                    <div className="flex justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={qrCodeDataUrl}
                        alt="Admin 2FA QR Code"
                        className="h-40 w-40"
                      />
                    </div>
                    <form onSubmit={handleEnableTotp} className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-[#0F172A]">
                          1. Scan this QR code in Google Authenticator or Authy.
                        </p>
                        {manualKey && (
                          <p className="mt-1.5 text-xs text-[#475569] break-all">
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
                          className="w-44 rounded-md border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm tracking-widest text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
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

              {/* Change Admin Password Section */}
              <section
                data-tour="security-password"
                className="rounded-md border border-[#E2E8F0] bg-white p-5 space-y-4"
              >
                <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-4">
                  <Lock className="h-5 w-5 text-[#0284C7]" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#0F172A]">
                      Change Admin Password
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      Update administrator credentials stored in MongoDB.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-3">
                  <div>
                    <label
                      htmlFor="admin-current-password"
                      className="mb-1 block text-xs font-medium text-[#475569]"
                    >
                      Current Password
                    </label>
                    <input
                      id="admin-current-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-new-password"
                      className="mb-1 block text-xs font-medium text-[#475569]"
                    >
                      New Password (min 8 characters)
                    </label>
                    <input
                      id="admin-new-password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-confirm-password"
                      className="mb-1 block text-xs font-medium text-[#475569]"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="admin-confirm-password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>

                  {status.isTotpEnabled && (
                    <div>
                      <label
                        htmlFor="admin-pw-totp"
                        className="mb-1 block text-xs font-medium text-[#475569]"
                      >
                        6-Digit Authenticator Code (2FA)
                      </label>
                      <input
                        id="admin-pw-totp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={pwTotpCode}
                        onChange={(e) =>
                          setPwTotpCode(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="000000"
                        className="w-44 rounded-md border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm tracking-widest text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>
                  )}

                  {pwError && (
                    <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      {pwError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={pwBusy}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    {pwBusy ? "Updating Password..." : "Update Admin Password"}
                  </button>
                </form>
              </section>
            </div>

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
                  data-tour="security-logout-all"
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

      {/* Post-Update "Logout from all devices" Modal (solid color theme, no glassmorphism) */}
      {showLogoutAllModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pw-updated-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="pw-updated-modal-title"
                  className="text-base font-semibold text-[#0F172A]"
                >
                  Password Updated Successfully
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Do you want to log out from all other devices? This will immediately invalidate every active admin session.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row-reverse gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                disabled={logoutAllBusy}
                onClick={handleModalLogoutAll}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                {logoutAllBusy ? "Logging out..." : "Logout from all devices"}
              </button>
              <button
                type="button"
                disabled={logoutAllBusy}
                onClick={() => {
                  setShowLogoutAllModal(false);
                  setMessage("Admin password updated. Current session kept active.");
                }}
                className="inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50"
              >
                Stay logged in here
              </button>
            </div>
          </div>
        </div>
      )}
      <AdminSpotlightTour
        key={`security-${spotlightOpen ? "open" : "closed"}`}
        open={spotlightOpen}
        steps={ADMIN_SPOTLIGHT_TOURS.security}
        lang={lang}
        onClose={() => setSpotlightOpen(false)}
      />
    </div>
  );
}
