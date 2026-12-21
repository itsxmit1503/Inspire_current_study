import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface PolicyShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function PolicyShell({ title, subtitle, children }: PolicyShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <header className="bg-[var(--sky)] text-white shadow-xs">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 shadow-xs"
          >
            <span className="text-sm sm:text-base font-extrabold tracking-tight">
              <span className="text-[#E53935]">Inspire</span>{" "}
              <span className="text-[#111827]">Current</span>{" "}
              <span className="text-[#1B7A2C]">Study</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 sky-shadow">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p>
          )}
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--ink)] border-t border-[var(--border)] pt-6">
            {children}
          </div>
        </div>
      </main>

      <footer className="bg-[var(--sky)] text-white py-5 text-center text-xs">
        <p>© 2026 Inspire Current Study · Inspirecurrentstudy01@gmail.com</p>
      </footer>
    </div>
  );
}
