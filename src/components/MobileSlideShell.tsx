"use client";

import React, { Suspense } from "react";
import { MobileBottomNav } from "@/components/MobileBottomNav";

export function MobileSlideShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex-1 flex flex-col overflow-x-clip">{children}</div>
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </>
  );
}
