"use client";

import React from "react";

export function Footer() {
  return (
    <footer className="bg-[var(--sky)] text-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <p className="text-base font-extrabold tracking-tight">
            Inspire Current Study
          </p>
          <p className="mt-0.5 text-xs text-white/90">
            रोज़ पढ़ो, आगे बढ़ो · MPPSC, SSC CGL, Railway NTPC, MP Police
          </p>
        </div>

        <nav
          aria-label="Footer links"
          className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-white/95"
        >
          <a href="#today" className="hover:underline">
            Current Affairs
          </a>
          <a href="#monthly" className="hover:underline">
            Monthly PDF
          </a>
          <a href="#ebooks" className="hover:underline">
            E-Books
          </a>
          <a href="#videos" className="hover:underline">
            Videos
          </a>
          <a href="#quiz" className="hover:underline">
            Quiz
          </a>
          <a href="#exams" className="hover:underline">
            Exam Calendar
          </a>
        </nav>

        <p className="text-xs text-white/90">
          © 2026 Inspire Current Study · Preview Prototype
        </p>
      </div>
    </footer>
  );
}
