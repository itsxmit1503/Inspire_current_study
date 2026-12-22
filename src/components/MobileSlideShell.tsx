"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getMobileTabIndex,
  MobileBottomNav,
} from "@/components/MobileBottomNav";

export function MobileSlideShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const prevTabIndexRef = useRef<number>(getMobileTabIndex(pathname));
  const isInitialRenderRef = useRef<boolean>(true);
  const [slideDir, setSlideDir] = useState<"none" | "right" | "left">("none");

  useEffect(() => {
    const currentTabIndex = getMobileTabIndex(pathname);
    if (isInitialRenderRef.current) {
      isInitialRenderRef.current = false;
      prevTabIndexRef.current = currentTabIndex;
      return;
    }

    const prevTabIndex = prevTabIndexRef.current;
    if (currentTabIndex > prevTabIndex) {
      setSlideDir("right");
    } else if (currentTabIndex < prevTabIndex) {
      setSlideDir("left");
    } else {
      setSlideDir("none");
    }
    prevTabIndexRef.current = currentTabIndex;
    if (window.innerWidth < 768) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname]);

  const animClass =
    slideDir === "right"
      ? "ics-mobile-slide-right"
      : slideDir === "left"
        ? "ics-mobile-slide-left"
        : "";

  return (
    <>
      <div
        key={pathname}
        className={`flex-1 flex flex-col overflow-x-clip ${animClass}`}
      >
        {children}
      </div>
      <MobileBottomNav />
    </>
  );
}
