import React, { Suspense } from "react";
import Link from "next/link";
import { requireAdminSession } from "@/lib/auth";
import { AdminDashboard } from "@/components/AdminDashboard";

async function AdminGate() {
  const admin = await requireAdminSession();

  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-4">
        <div className="max-w-md w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sky-shadow">
          <h1 className="text-xl font-extrabold text-[var(--ink)]">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Please sign in with an administrator account on the home page to
            access the Inspire Current Study CMS.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-bold text-white btn-primary-tactile"
          >
            Return to Home &amp; Sign In
          </Link>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-sm text-[var(--muted)]">
          Checking administrator session...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
