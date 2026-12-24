"use client";

import React, { useEffect, useState } from "react";
import { InnerPageShell } from "@/components/InnerPageShell";
import { TestSeriesSection } from "@/components/TestSeriesSection";
import { DEFAULT_TEST_SERIES, TestSeriesItem } from "@/data/mockContent";
import { useGlobalLang } from "@/lib/useGlobalLang";

export default function TestSeriesPage() {
  const [lang] = useGlobalLang();
  const [items, setItems] = useState<TestSeriesItem[]>(
    DEFAULT_TEST_SERIES.map((t) => ({
      ...t,
      unlocked: !t.isPro,
      targetUrl: t.isPro ? undefined : t.targetUrl,
    }))
  );
  const [hasActivePro, setHasActivePro] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/content");
        if (!active || !res.ok) return;
        const data = (await res.json()) as {
          testSeries?: TestSeriesItem[];
          hasActivePro?: boolean;
        };
        if (data.testSeries) setItems(data.testSeries);
        if (typeof data.hasActivePro === "boolean") {
          setHasActivePro(data.hasActivePro);
        }
      } catch {
        // Keep static fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <InnerPageShell title="Test Series" backHref="/" backLabel="Home">
      <TestSeriesSection
        lang={lang}
        items={items}
        hasActivePro={hasActivePro}
        isDedicatedPage
      />
    </InnerPageShell>
  );
}
