"use client";

import React from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

const BLOCKED_PREFIXES = ["/q8v-k2m9-z4x7", "/typing-test", "/dashboard"];

export function AdSenseScript({ clientId }: { clientId: string }) {
  const pathname = usePathname() || "/";
  const isBlocked = BLOCKED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (!clientId || isBlocked) {
    return null;
  }

  return (
    <Script
      id="google-adsense-script"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
