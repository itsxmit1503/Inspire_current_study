import React, { Suspense } from "react";
import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { MobileSlideShell } from "@/components/MobileSlideShell";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
  adjustFontFallback: true,
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://inspirecurrentstudy.in"),
  title: "Inspire Current Study — रोज़ पढ़ो, आगे बढ़ो | Current Affairs & Exam Prep",
  description:
    "सरकारी परीक्षाओं (SSC CGL, Railway NTPC, MPPSC, MP Police) के लिए रोज़ की करेंट अफेयर्स, ई-बुक्स, वीडियो और क्विज़ - एक ही जगह।",
  icons: {
    icon: [
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
      { url: "/images/logo.png", sizes: "1600x1600", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();

  return (
    <html
      lang="hi"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${notoDevanagari.variable} scroll-smooth`}
    >
      <head>
        <meta name="color-scheme" content="light" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("ics-theme");if(s==="dark"){document.documentElement.classList.add("dark");document.querySelector('meta[name="color-scheme"]').setAttribute("content","dark");}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-[#BCE6FB] selection:text-[#0F2940]">
        <Suspense fallback={null}>
          <MobileSlideShell>{children}</MobileSlideShell>
        </Suspense>
        {adsenseClientId && (
          <Script
            id="google-adsense-script"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClientId)}`}
            strategy="afterInteractive"
            crossOrigin="anonymous"
          />
        )}
      </body>
    </html>
  );
}
