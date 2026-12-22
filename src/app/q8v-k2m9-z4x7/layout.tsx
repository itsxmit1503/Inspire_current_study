import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Console | Inspire Current Study",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminIsolatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
