import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Instrument_Serif,
  Noto_Sans_Devanagari,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Inspire Current Study — रोज़ पढ़ो, आगे बढ़ो | Bilingual Exam & Current Affairs",
  description:
    "Daily Current Affairs, Monthly PDFs, Free E-Books, Video Classes, and Interactive Quizzes for SSC CGL, Railway NTPC, MPPSC, and MP Police Constable.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hi"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${notoDevanagari.variable} scroll-smooth`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem("ics-color-scheme");if(s==="light"||s==="dark"){document.querySelector('meta[name="color-scheme"]').setAttribute("content",s);}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-[var(--soft-wash)] selection:text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
