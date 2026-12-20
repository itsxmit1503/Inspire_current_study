"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";

export interface ToastMessage {
  id: string;
  text: string;
  tone?: "info" | "success";
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-start gap-2.5 border border-[var(--hairline)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink)] shadow-lg"
          >
            {toast.tone === "success" ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 mt-0.5 text-[var(--success)]"
                strokeWidth={1.75}
              />
            ) : (
              <Info
                className="h-4 w-4 shrink-0 mt-0.5 text-[var(--accent)]"
                strokeWidth={1.75}
              />
            )}
            <span className="flex-1 leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-[var(--muted)] hover:text-[var(--ink)] p-0.5"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
