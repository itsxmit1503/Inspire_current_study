"use client";

import React, { useEffect, useRef, useState } from "react";

interface TurnstileWidgetProps {
  onToken: (token: string) => void;
  resetKey?: number;
  lang?: "hi" | "en";
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: (errorCode?: string) => void;
        }
      ) => string;
      reset?: (widgetId?: string) => void;
      remove?: (widgetId: string) => void;
    };
  }
}

export function TurnstileWidget({
  onToken,
  resetKey = 0,
  lang = "en",
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const onTokenRef = useRef(onToken);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!siteKey || !containerRef.current) return;

    let cancelled = false;
    let pollTimer: number | undefined;
    let scriptEl: HTMLScriptElement | null = null;

    const getTheme = (): "light" | "dark" =>
      document.documentElement.classList.contains("dark") ? "dark" : "light";

    const renderWidget = () => {
      if (cancelled || !window.turnstile || !containerRef.current) return;
      if (widgetIdRef.current && window.turnstile.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore stale widget cleanup errors
        }
        widgetIdRef.current = undefined;
      }

      onTokenRef.current("");

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: getTheme(),
        callback: (token) => {
          if (cancelled) return;
          setStatus("ready");
          onTokenRef.current(token);
        },
        "expired-callback": () => {
          if (cancelled) return;
          setStatus("loading");
          onTokenRef.current("");
          if (widgetIdRef.current && window.turnstile?.reset) {
            try {
              window.turnstile.reset(widgetIdRef.current);
            } catch {
              // Ignore reset errors
            }
          }
        },
        "error-callback": () => {
          if (cancelled) return;
          setStatus("error");
          onTokenRef.current("");
        },
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]'
      );
      if (existingScript) {
        scriptEl = existingScript;
        existingScript.addEventListener("load", renderWidget);
        // Fallback in case load already fired before mount
        pollTimer = window.setInterval(() => {
          if (window.turnstile) {
            window.clearInterval(pollTimer);
            renderWidget();
          }
        }, 150);
      } else {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = renderWidget;
        script.onerror = () => {
          if (!cancelled) setStatus("error");
        };
        document.head.appendChild(script);
        scriptEl = script;
      }
    }

    return () => {
      cancelled = true;
      if (pollTimer) window.clearInterval(pollTimer);
      if (scriptEl) scriptEl.removeEventListener("load", renderWidget);
      if (widgetIdRef.current && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = undefined;
      }
    };
  }, [siteKey]);

  // Reset widget cleanly whenever parent increments resetKey (e.g. failed login/OTP)
  useEffect(() => {
    if (!siteKey || resetKey === 0) return;
    onTokenRef.current("");
    if (widgetIdRef.current && window.turnstile?.reset) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // Ignore reset errors
      }
    }
  }, [resetKey, siteKey]);

  if (!siteKey) return null;

  return (
    <div className="my-2 flex flex-col items-center gap-1.5">
      <div ref={containerRef} className="min-h-[65px] flex items-center justify-center" />
      {status === "loading" && (
        <p className="text-[11px] font-medium text-[var(--muted)]">
          {lang === "hi"
            ? "सुरक्षा जाँच (Turnstile) लोड हो रही है..."
            : "Verifying security check..."}
        </p>
      )}
      {status === "error" && (
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--danger)]">
          <span>
            {lang === "hi"
              ? "सुरक्षा जाँच विफल रही। पुनः प्रयास करें।"
              : "Security check failed. Please retry."}
          </span>
          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              if (widgetIdRef.current && window.turnstile?.reset) {
                window.turnstile.reset(widgetIdRef.current);
              }
            }}
            className="underline font-bold"
          >
            {lang === "hi" ? "रीलोड" : "Retry"}
          </button>
        </div>
      )}
    </div>
  );
}
