<div align="center">

# Inspire Current Study

### **रोज़ पढ़ो, आगे बढ़ो** · *Read Daily, Move Ahead*

A high-craft, bilingual (**Hindi + English**) competitive exam preparation and daily current affairs platform built for Indian government-job aspirants (**MPPSC, SSC CGL, Railway NTPC, MP Police Constable**).

[![Next.js](https://img.shields.io/badge/Next.js-16.5-0B1B2B?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0284C7?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=06111B)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-0B1B2B?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)

</div>

---

## Editorial Design & Vision

**Inspire Current Study** is designed like a modern broadsheet publication paired with a fast, focused study workspace—avoiding generic SaaS templates in favor of crisp hairlines, `tabular-nums` alignment, and a refined **Sky-Blue Editorial** palette in both Light and Dark modes.

- **Bilingual First (`हिं | EN`)**: Natural Hindi (Devanagari via `Noto Sans Devanagari`) for study material and headlines, paired with `Plus Jakarta Sans` for UI/metrics and `Instrument Serif` for editorial accents.
- **Zero-FOUC Light & Dark Mode**: Instant theme switching backed by `<meta name="color-scheme">` and CSS `light-dark()` tokens.
- **Mobile-Ready (`320px+`)**: Responsive `@container` exam tables, horizontal snap e-book shelves, and bottom-sheet article reader drawers.

---

## Core Features

| Section | Highlights |
| :--- | :--- |
| **Live Ticker & Sticky Nav** | Pause-on-hover exam alert strip, geometric monogram SVG, `हिं \| EN` toggle, `Cmd/Ctrl + K` global search, and slide-over mobile drawer. |
| **Broadsheet Hero (60/40)** | Instant command-style search dropdown (`Articles` + `Resources`) and **Today's Top 3 Briefings** live-index card. |
| **Daily Current Affairs** | Category filter tabs (`All`, `National`, `Economy`, `MP Special`, `Science`, `Sports`, `International`) with Framer Motion `layoutId` underline, 2-column Lead Story, `localStorage` bookmarks, and slide-over **Reader Drawer**. |
| **Monthly PDFs & E-Books** | Editorial journal cover cards (`Nov`, `Oct`, `Sep 2026`) with **Preview Topics** modal + 4 subject handbooks (`Static GK`, `Polity`, `MP GK`, `Maths`). |
| **Video Classroom** | `aspect-video` editorial frames opening a **Video Preview Modal** with clickable chapter timestamps. |
| **Interactive Daily Quiz** | Focused exam mode with animated progress bar, `1–4` keyboard shortcuts, instant explanations, and final accuracy score. |
| **Exam Calendar & Alerts** | Responsive `@container` data table (`SSC CGL`, `MP Police`, `Railway NTPC`, `MPPSC`) with `Notify Me` toggles and WhatsApp/Email alert capture. |

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css          # Sky-Blue light-dark() tokens, @container table, marquee
│   ├── layout.tsx           # Google Fonts + zero-FOUC color-scheme script
│   └── page.tsx             # Main interactive client shell + localStorage bookmarks
├── components/
│   ├── Header.tsx           # Ticker bar, sticky navbar, theme & language toggles
│   ├── Hero.tsx             # 60/40 broadsheet hero, instant search, Top 3 briefings
│   ├── NewsSection.tsx      # Asymmetric news grid + layoutId category tabs
│   ├── ReaderDrawer.tsx     # Slide-over / bottom-sheet article reader + Exam Key Point
│   ├── ResourcesShelf.tsx   # Monthly PDF journal covers + E-Books shelf
│   ├── VideosSection.tsx    # Video classroom grid
│   ├── VideoModal.tsx       # Native <dialog> video preview + chapter timestamps
│   ├── QuizArena.tsx        # Keyboard-enabled MCQ arena + score summary
│   ├── ExamCalendar.tsx     # Responsive exam tracker table
│   ├── SubscribeBand.tsx    # WhatsApp / Email daily alert capture
│   ├── SearchCommandModal.tsx # Global Cmd+K / Ctrl+K search dialog
│   ├── Toast.tsx            # Accessible toast notifications
│   └── Footer.tsx           # Wordmark, anchor links & channel links
└── data/
    └── mockContent.ts       # Typed bilingual data (ready for MongoDB/API swap)
```

---

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verify Production Build & Lint

```bash
npm run lint
npm run build
```

---

## Production Architecture Roadmap

All content arrays in `src/data/mockContent.ts` are typed and structured to swap cleanly into Next.js API routes and MongoDB collections:

- `CURRENT_AFFAIRS` → `/api/articles` (`articles` collection)
- `MONTHLY_PDFS` → `/api/pdfs` (`monthly_pdfs` + Cloud Storage)
- `EBOOKS` → `/api/ebooks` (`ebooks` + Cloud Storage)
- `VIDEO_CLASSES` → `/api/videos` (`videos` + YouTube embeds)
- `DAILY_QUIZ` → `/api/quiz/daily` (`quizzes` collection)
- `EXAM_CALENDAR` → `/api/exams` (`exam_calendar` collection)

---

## Deploy on Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import `itsxmit1503/Inspire_current_study`.
3. Keep the default **Next.js** preset (`Build Command: npm run build`, `Output Directory: .next`, `Root Directory: ./`).
4. No environment variables are required for the preview prototype.
5. Click **Deploy**.

---

<div align="center">
  <sub>© 2026 Inspire Current Study · Interactive Preview Prototype</sub>
</div>
