import React, { Suspense } from "react";
import { requireAdminSession } from "@/lib/auth";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminLoginForm } from "@/components/AdminLoginForm";

async function AdminGate() {
  const admin = await requireAdminSession();

  if (!admin) {
    return <AdminLoginForm />;
  }

  return <AdminDashboard />;
}

export default function AdminConsolePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-sm text-[#475569]">
          Loading Admin Console...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
