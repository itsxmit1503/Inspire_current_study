"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  FileText,
  Keyboard,
  LayoutDashboard,
  Newspaper,
  PlayCircle,
  Plus,
  Radio,
  Settings,
  Trash2,
  Upload,
} from "lucide-react";
import {
  DEFAULT_SITE_SETTINGS,
  QUALIFICATION_OPTIONS,
  QualificationLevel,
  SectionVisibilityData,
  TickerItemData,
} from "@/data/mockContent";
import { TYPING_EXAM_CATEGORIES, TypingExamCategory } from "@/data/typingData";

type AdminTab =
  | "overview"
  | "articles"
  | "community"
  | "ebooks"
  | "videos"
  | "exams"
  | "typing"
  | "settings";

interface AdminOverviewData {
  stats: {
    articles: number;
    communityPosts: number;
    ebooks: number;
    users: number;
    paidOrders: number;
    subscribers: number;
  };
  articles: {
    id: string;
    slug?: string;
    category: string;
    dateLabelHi?: string;
    dateLabelEn: string;
    headlineHi: string;
    headlineEn: string;
    summaryHi?: string;
    summaryEn?: string;
    examKeyPointHi?: string;
    examKeyPointEn?: string;
    imageUrl?: string;
    source?: string;
  }[];
  communityPosts: {
    id: string;
    captionHi: string;
    captionEn: string;
    images: string[];
    status: "Published" | "Scheduled" | "Archived";
    reactions: number;
    createdAt: string;
  }[];
  ebooks: {
    id: string;
    kind: "monthly" | "ebook";
    subjectTag: string;
    titleEn: string;
    isPaid: boolean;
    priceInr: number;
    pages: number;
  }[];
  exams: {
    id: string;
    examName: string;
    status: string;
    expectedDate: string;
    qualifications: QualificationLevel[];
  }[];
  videos?: {
    id: string;
    youtubeId: string;
    titleEn: string;
    tag: string;
    duration: string;
  }[];
  settings: {
    email: string;
    telegramUrl: string;
    youtubeUrl: string;
    instagramUrl: string;
    whatsappChannelUrl: string;
    upiId?: string;
    upiQrUrl?: string;
    tickerHeadlines: string[];
    tickerItems?: TickerItemData[];
    sectionVisibility?: SectionVisibilityData;
  } | null;
}

async function uploadDirectToCloudinary(
  file: File,
  folder: "articles" | "community" | "ebooks" | "covers",
  resourceType: "image" | "raw"
): Promise<string> {
  const sigRes = await fetch("/api/admin/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder,
      resourceType,
      mimeType: file.type,
      fileSizeBytes: file.size,
    }),
  });
  const sigData = (await sigRes.json()) as {
    cloudName?: string;
    apiKey?: string;
    timestamp?: number;
    signature?: string;
    folder?: string;
    resourceType?: string;
    error?: string;
  };
  if (!sigRes.ok || !sigData.signature || !sigData.cloudName) {
    throw new Error(sigData.error || "Upload signature failed.");
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sigData.apiKey!);
  form.append("timestamp", String(sigData.timestamp!));
  form.append("signature", sigData.signature);
  form.append("folder", sigData.folder!);

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${sigData.cloudName}/${resourceType}/upload`,
    { method: "POST", body: form }
  );
  const uploadJson = (await uploadRes.json()) as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (!uploadRes.ok || !uploadJson.secure_url) {
    throw new Error(uploadJson.error?.message || "Cloudinary upload failed.");
  }
  return uploadJson.secure_url;
}

export function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  // Article form
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artSlug, setArtSlug] = useState("");
  const [artCat, setArtCat] = useState("National");
  const [artDateHi, setArtDateHi] = useState("आज");
  const [artDateEn, setArtDateEn] = useState("Today");
  const [artSource, setArtSource] = useState("");
  const [artImageUrl, setArtImageUrl] = useState("");
  const [artHeadHi, setArtHeadHi] = useState("");
  const [artHeadEn, setArtHeadEn] = useState("");
  const [artSumHi, setArtSumHi] = useState("");
  const [artSumEn, setArtSumEn] = useState("");
  const [artKeyHi, setArtKeyHi] = useState("");
  const [artKeyEn, setArtKeyEn] = useState("");

  // Community form
  const [postCat, setPostCat] = useState<
    "Inspiration" | "Akashvani" | "Exam Alert" | "Current Affairs"
  >("Inspiration");
  const [postTab, setPostTab] = useState<
    "Published" | "Scheduled" | "Archived"
  >("Published");
  const [postCapHi, setPostCapHi] = useState("");
  const [postCapEn, setPostCapEn] = useState("");
  const [postStatus, setPostStatus] = useState<
    "Published" | "Scheduled" | "Archived"
  >("Published");
  const [postImages, setPostImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // E-Book form
  const [ebKind, setEbKind] = useState<"ebook" | "monthly">("ebook");
  const [ebTag, setEbTag] = useState("");
  const [ebTitleHi, setEbTitleHi] = useState("");
  const [ebTitleEn, setEbTitleEn] = useState("");
  const [ebSub, setEbSub] = useState("");
  const [ebPages, setEbPages] = useState(80);
  const [ebPaid, setEbPaid] = useState(false);
  const [ebPrice, setEbPrice] = useState(49);
  const [ebPdfUrl, setEbPdfUrl] = useState("");

  // Exam form
  const [exName, setExName] = useState("");
  const [exBody, setExBody] = useState("");
  const [exStatus, setExStatus] = useState<
    "Open" | "Notification Soon" | "Upcoming"
  >("Open");
  const [exDate, setExDate] = useState("");
  const [exCat, setExCat] = useState("MP Police");
  const [exQuals, setExQuals] = useState<QualificationLevel[]>(["12th Pass"]);

  // Typing Plans & Coupon state
  const [typingPlans, setTypingPlans] = useState<
    {
      id: string;
      title: string;
      durationDays: number;
      price: number;
      originalPrice: number;
      discountBadge?: string;
      isActive: boolean;
      isPopular: boolean;
    }[]
  >([]);
  const [pendingUpiUsers, setPendingUpiUsers] = useState<
    {
      id: string;
      name: string;
      email: string;
      typingSubscription?: { planTitle: string; paymentRef?: string };
    }[]
  >([]);
  const [couponCode, setCouponCode] = useState("ICS2026");
  const [couponType, setCouponType] = useState<"percent" | "flat">("percent");
  const [couponPct, setCouponPct] = useState(20);
  const [couponFlat, setCouponFlat] = useState(0);
  const [couponScope, setCouponScope] = useState<
    "all" | "ebooks" | "typing" | "selected"
  >("all");
  const [couponActive, setCouponActive] = useState(true);
  const [couponReq, setCouponReq] = useState(false);

  // Typing Passages state
  const [typingPassages, setTypingPassages] = useState<
    { id: string; category: string; language: string; title: string; isFreeDemo: boolean }[]
  >([]);
  const [pasCat, setPasCat] = useState<TypingExamCategory>("SSC CGL/CHSL");
  const [pasLang, setPasLang] = useState<"en" | "hi">("en");
  const [pasTitle, setPasTitle] = useState("");
  const [pasText, setPasText] = useState("");
  const [pasFree, setPasFree] = useState(false);

  // Video Class state
  const [vidId, setVidId] = useState("");
  const [vidUrl, setVidUrl] = useState("");
  const [vidTitleHi, setVidTitleHi] = useState("");
  const [vidTitleEn, setVidTitleEn] = useState("");
  const [vidTag, setVidTag] = useState("YouTube Class");
  const [vidDur, setVidDur] = useState("18:00");
  const [vidDesc, setVidDesc] = useState("");

  // Settings form
  const [setEmail, setSetEmail] = useState("Inspirecurrentstudy01@gmail.com");
  const [setTg, setSetTg] = useState("https://t.me/InspireCurrentStudy");
  const [setYt, setSetYt] = useState("https://youtube.com/@ics72");
  const [setIg, setSetIg] = useState(
    "https://www.instagram.com/inspire_current_study01/"
  );
  const [setWa, setSetWa] = useState("");
  const [setUpiId, setSetUpiId] = useState("");
  const [setUpiQr, setSetUpiQr] = useState("");
  const [tickerItems, setTickerItems] = useState<TickerItemData[]>(
    DEFAULT_SITE_SETTINGS.tickerItems!
  );
  const [sectionVis, setSectionVis] = useState<SectionVisibilityData>(
    DEFAULT_SITE_SETTINGS.sectionVisibility!
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (!res.ok) {
        setErrMsg("Unable to load admin data. Check database connection.");
        return;
      }
      const json = (await res.json()) as AdminOverviewData;
      setData(json);
      if (json.settings) {
        setSetEmail(json.settings.email);
        setSetTg(json.settings.telegramUrl);
        setSetYt(json.settings.youtubeUrl);
        setSetIg(json.settings.instagramUrl || "");
        setSetWa(json.settings.whatsappChannelUrl || "");
        setSetUpiId(json.settings.upiId || "");
        setSetUpiQr(json.settings.upiQrUrl || "");
        if (json.settings.tickerItems?.length) {
          setTickerItems(json.settings.tickerItems);
        }
        if (json.settings.sectionVisibility) {
          setSectionVis(json.settings.sectionVisibility);
        }
      }
      const typRes = await fetch("/api/admin/typing");
      if (typRes.ok) {
        const typJson = (await typRes.json()) as {
          plans?: typeof typingPlans;
          passages?: typeof typingPassages;
          coupons?: {
            code: string;
            discountType?: "percent" | "flat";
            discountPercent: number;
            flatOffInr?: number;
            scope?: "all" | "ebooks" | "typing" | "selected";
            isActive: boolean;
            requireCouponBeforeCheckout: boolean;
          }[];
          pendingUpiUsers?: typeof pendingUpiUsers;
        };
        if (typJson.plans) setTypingPlans(typJson.plans);
        if (typJson.passages) setTypingPassages(typJson.passages);
        if (typJson.pendingUpiUsers)
          setPendingUpiUsers(typJson.pendingUpiUsers);
        if (typJson.coupons?.[0]) {
          setCouponCode(typJson.coupons[0].code);
          setCouponType(typJson.coupons[0].discountType || "percent");
          setCouponPct(typJson.coupons[0].discountPercent);
          setCouponFlat(typJson.coupons[0].flatOffInr || 0);
          setCouponScope(typJson.coupons[0].scope || "all");
          setCouponActive(typJson.coupons[0].isActive);
          setCouponReq(typJson.coupons[0].requireCouponBeforeCheckout);
        }
      }
    } catch {
      setErrMsg("Network error loading admin data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/overview");
        if (!active) return;
        if (!res.ok) {
          setErrMsg("Unable to load admin data. Check database connection.");
          return;
        }
        const json = (await res.json()) as AdminOverviewData;
        setData(json);
        if (json.settings) {
          setSetEmail(json.settings.email);
          setSetTg(json.settings.telegramUrl);
          setSetYt(json.settings.youtubeUrl);
          setSetIg(json.settings.instagramUrl || "");
          setSetWa(json.settings.whatsappChannelUrl || "");
          setSetUpiId(json.settings.upiId || "");
          setSetUpiQr(json.settings.upiQrUrl || "");
          if (json.settings.tickerItems?.length) {
            setTickerItems(json.settings.tickerItems);
          }
          if (json.settings.sectionVisibility) {
            setSectionVis(json.settings.sectionVisibility);
          }
        }
        const typRes = await fetch("/api/admin/typing");
        if (active && typRes.ok) {
          const typJson = (await typRes.json()) as {
            plans?: typeof typingPlans;
            passages?: typeof typingPassages;
            coupons?: {
              code: string;
              discountType?: "percent" | "flat";
              discountPercent: number;
              flatOffInr?: number;
              scope?: "all" | "ebooks" | "typing" | "selected";
              isActive: boolean;
              requireCouponBeforeCheckout: boolean;
            }[];
            pendingUpiUsers?: typeof pendingUpiUsers;
          };
          if (typJson.plans) setTypingPlans(typJson.plans);
          if (typJson.passages) setTypingPassages(typJson.passages);
          if (typJson.pendingUpiUsers)
            setPendingUpiUsers(typJson.pendingUpiUsers);
          if (typJson.coupons?.[0]) {
            setCouponCode(typJson.coupons[0].code);
            setCouponType(typJson.coupons[0].discountType || "percent");
            setCouponPct(typJson.coupons[0].discountPercent);
            setCouponFlat(typJson.coupons[0].flatOffInr || 0);
            setCouponScope(typJson.coupons[0].scope || "all");
            setCouponActive(typJson.coupons[0].isActive);
            setCouponReq(typJson.coupons[0].requireCouponBeforeCheckout);
          }
        }
      } catch {
        if (active) setErrMsg("Network error loading admin data.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const flash = (msg: string, isErr = false) => {
    if (isErr) {
      setErrMsg(msg);
      setStatusMsg("");
    } else {
      setStatusMsg(msg);
      setErrMsg("");
    }
  };

  const handleUploadArticleImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadDirectToCloudinary(file, "articles", "image");
      setArtImageUrl(url);
      flash("Article cover image uploaded to Cloudinary.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArtSlug("");
    setArtCat("National");
    setArtDateHi("आज");
    setArtDateEn("Today");
    setArtSource("");
    setArtImageUrl("");
    setArtHeadHi("");
    setArtHeadEn("");
    setArtSumHi("");
    setArtSumEn("");
    setArtKeyHi("");
    setArtKeyEn("");
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingArticleId) {
      const res = await fetch("/api/admin/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingArticleId,
          category: artCat,
          dateLabelHi: artDateHi || "आज",
          dateLabelEn: artDateEn || "Today",
          headlineHi: artHeadHi,
          headlineEn: artHeadEn,
          summaryHi: artSumHi,
          summaryEn: artSumEn,
          examKeyPointHi: artKeyHi,
          examKeyPointEn: artKeyEn,
          imageUrl: artImageUrl,
          source: artSource,
        }),
      });
      if (res.ok) {
        flash("Article updated.");
        resetArticleForm();
        loadData();
      } else {
        const err = (await res.json()) as { error?: string };
        flash(err.error || "Failed to update article.", true);
      }
      return;
    }

    const res = await fetch("/api/admin/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: artSlug.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
        category: artCat,
        dateLabelHi: artDateHi || "आज",
        dateLabelEn: artDateEn || "Today",
        readingTimeMin: 3,
        headlineHi: artHeadHi,
        headlineEn: artHeadEn,
        summaryHi: artSumHi,
        summaryEn: artSumEn,
        bulletPointsHi: [artSumHi],
        bulletPointsEn: [artSumEn],
        examKeyPointHi: artKeyHi,
        examKeyPointEn: artKeyEn,
        relevantExams: ["MPPSC Prelims", "SSC CGL"],
        imageUrl: artImageUrl,
        source: artSource,
        published: true,
      }),
    });
    if (res.ok) {
      flash("Article published.");
      resetArticleForm();
      loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      flash(err.error || "Failed to publish article.", true);
    }
  };

  const handleUploadCommunityPhotos = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const f of files.slice(0, 4)) {
        const url = await uploadDirectToCloudinary(f, "community", "image");
        urls.push(url);
      }
      setPostImages((prev) => [...prev, ...urls]);
      flash(`Uploaded ${urls.length} image(s) to Cloudinary.`);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: postCat,
        captionHi: postCapHi,
        captionEn: postCapEn,
        images: postImages,
        status: postStatus,
      }),
    });
    if (res.ok) {
      flash("Community post saved.");
      setPostCapHi("");
      setPostCapEn("");
      setPostImages([]);
      loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      flash(err.error || "Failed to save post.", true);
    }
  };

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadDirectToCloudinary(file, "ebooks", "raw");
      setEbPdfUrl(url);
      flash("PDF uploaded directly to Cloudinary.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "PDF upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateEbook = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/ebooks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: ebKind,
        subjectTag: ebTag,
        titleHi: ebTitleHi,
        titleEn: ebTitleEn,
        subtitle: ebSub,
        pages: ebPages,
        isPaid: ebPaid,
        priceInr: ebPaid ? ebPrice : 0,
        pdfUrl: ebPdfUrl,
        published: true,
      }),
    });
    if (res.ok) {
      flash("E-Book / PDF saved.");
      setEbTag("");
      setEbTitleHi("");
      setEbTitleEn("");
      setEbSub("");
      setEbPdfUrl("");
      loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      flash(err.error || "Failed to save E-Book.", true);
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const statusHiMap = {
      Open: "आवेदन शुरू",
      "Notification Soon": "जल्द सूचना",
      Upcoming: "आगामी",
    };
    const res = await fetch("/api/admin/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examName: exName,
        conductingBody: exBody,
        status: exStatus,
        statusHi: statusHiMap[exStatus],
        expectedDate: exDate,
        categoryTag: exCat,
        qualifications: exQuals.length > 0 ? exQuals : ["12th Pass"],
      }),
    });
    if (res.ok) {
      flash("Exam added to calendar.");
      setExName("");
      setExBody("");
      setExDate("");
      loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      flash(err.error || "Failed to add exam.", true);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: setEmail,
        telegramUrl: setTg,
        youtubeUrl: setYt,
        instagramUrl: setIg,
        whatsappChannelUrl: setWa,
        upiId: setUpiId,
        upiQrUrl: setUpiQr,
        tickerItems,
        sectionVisibility: sectionVis,
      }),
    });
    if (res.ok) {
      flash("Site settings, tickers, and section visibility updated.");
      loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      flash(err.error || "Failed to update settings.", true);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "articles", label: "Current Affairs", icon: Newspaper },
    { id: "community", label: "Community Posts", icon: Radio },
    { id: "ebooks", label: "E-Books & PDFs", icon: BookOpen },
    { id: "videos", label: "Video Classes", icon: PlayCircle },
    { id: "exams", label: "Exam Calendar", icon: CalendarDays },
    { id: "typing", label: "Typing & Coupons", icon: Keyboard },
    { id: "settings", label: "Tickers & Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="bg-[var(--sky)] text-white shadow-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white px-3 py-1 text-xs sm:text-sm font-extrabold">
              <span className="text-[#E53935]">Inspire</span>{" "}
              <span className="text-[#111827]">Current</span>{" "}
              <span className="text-[#1B7A2C]">Study</span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Admin CMS
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            View Site
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[var(--primary)] text-white btn-primary-tactile"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sky)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-xl bg-[var(--success-bg)] px-4 py-2.5 text-xs font-bold text-[var(--success)]">
            {statusMsg}
          </div>
        )}
        {errMsg && (
          <div className="mt-4 rounded-xl bg-[var(--danger-bg)] px-4 py-2.5 text-xs font-bold text-[var(--danger)]">
            {errMsg}
          </div>
        )}

        {loading || !data ? (
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
            Loading CMS data...
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {tab === "overview" && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: "Articles", val: data.stats.articles },
                  { label: "Community", val: data.stats.communityPosts },
                  { label: "E-Books/PDFs", val: data.stats.ebooks },
                  { label: "Users", val: data.stats.users },
                  { label: "Paid Orders", val: data.stats.paidOrders },
                  { label: "Subscribers", val: data.stats.subscribers },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sky-shadow"
                  >
                    <p className="text-xs font-bold text-[var(--muted)]">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--primary)]">
                      {stat.val}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === "articles" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={handleCreateArticle}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingArticleId
                        ? "Edit Bilingual Article"
                        : "Publish Bilingual Article"}
                    </h2>
                    {editingArticleId && (
                      <button
                        type="button"
                        onClick={resetArticleForm}
                        className="text-xs font-bold text-[var(--muted)] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required={!editingArticleId}
                      disabled={Boolean(editingArticleId)}
                      placeholder="slug-like-this"
                      value={artSlug}
                      onChange={(e) => setArtSlug(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs disabled:opacity-60"
                    />
                    <select
                      value={artCat}
                      onChange={(e) => setArtCat(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    >
                      {[
                        "National",
                        "Economy",
                        "MP Special",
                        "Science",
                        "Sports",
                        "International",
                      ].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      placeholder="Date (Hi) e.g. आज"
                      value={artDateHi}
                      onChange={(e) => setArtDateHi(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Date (En) e.g. Today"
                      value={artDateEn}
                      onChange={(e) => setArtDateEn(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Source (PIB, Akashvani...)"
                      value={artSource}
                      onChange={(e) => setArtSource(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-full bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {uploading
                            ? "Uploading..."
                            : "Upload Cover Image (Cloudinary)"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadArticleImage}
                          className="sr-only"
                        />
                      </label>
                      {artImageUrl && (
                        <button
                          type="button"
                          onClick={() => setArtImageUrl("")}
                          className="text-[11px] font-bold text-[var(--danger)] hover:underline"
                        >
                          Remove Image
                        </button>
                      )}
                    </div>
                    <input
                      placeholder="Or paste Cover Image URL (optional)"
                      value={artImageUrl}
                      onChange={(e) => setArtImageUrl(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px]"
                    />
                  </div>
                  <input
                    required
                    placeholder="Hindi Headline"
                    value={artHeadHi}
                    onChange={(e) => setArtHeadHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="English Headline"
                    value={artHeadEn}
                    onChange={(e) => setArtHeadEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Hindi Summary"
                    value={artSumHi}
                    onChange={(e) => setArtSumHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="English Summary"
                    value={artSumEn}
                    onChange={(e) => setArtSumEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Exam Key Point (Hindi)"
                    value={artKeyHi}
                    onChange={(e) => setArtKeyHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Exam Key Point (English)"
                    value={artKeyEn}
                    onChange={(e) => setArtKeyEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {editingArticleId ? "Save Changes" : "Publish Article"}
                  </button>
                </form>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                  <h2 className="text-base font-extrabold">
                    Existing Articles ({data.articles.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[30rem] overflow-y-auto">
                    {data.articles.map((a) => (
                      <div
                        key={a.id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">
                            {a.headlineHi}
                          </p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {a.category} · {a.dateLabelEn}
                            {a.source ? ` · ${a.source}` : ""}
                            {a.imageUrl ? " · Has Image" : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingArticleId(a.id);
                              setArtSlug(a.slug || "");
                              setArtCat(a.category || "National");
                              setArtDateHi(a.dateLabelHi || "आज");
                              setArtDateEn(a.dateLabelEn || "Today");
                              setArtSource(a.source || "");
                              setArtImageUrl(a.imageUrl || "");
                              setArtHeadHi(a.headlineHi || "");
                              setArtHeadEn(a.headlineEn || "");
                              setArtSumHi(a.summaryHi || "");
                              setArtSumEn(a.summaryEn || "");
                              setArtKeyHi(a.examKeyPointHi || "");
                              setArtKeyEn(a.examKeyPointEn || "");
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/articles?id=${a.id}`, {
                                method: "DELETE",
                              });
                              loadData();
                            }}
                            className="p-1.5 text-[var(--danger)] hover:bg-[var(--danger-bg)] rounded-lg"
                            aria-label="Delete article"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "community" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={handleCreatePost}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Create Community Post
                  </h2>
                  <textarea
                    required
                    rows={3}
                    placeholder="Hindi Caption (Akashvani / Quick Bulletin)"
                    value={postCapHi}
                    onChange={(e) => setPostCapHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="English Caption"
                    value={postCapEn}
                    onChange={(e) => setPostCapEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={postCat}
                      onChange={(e) =>
                        setPostCat(
                          e.target.value as
                            | "Inspiration"
                            | "Akashvani"
                            | "Exam Alert"
                            | "Current Affairs"
                        )
                      }
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                    >
                      <option value="Inspiration">Inspiration</option>
                      <option value="Akashvani">Akashvani</option>
                      <option value="Exam Alert">Exam Alert</option>
                      <option value="Current Affairs">Current Affairs</option>
                    </select>
                    <select
                      value={postStatus}
                      onChange={(e) =>
                        setPostStatus(
                          e.target.value as
                            | "Published"
                            | "Scheduled"
                            | "Archived"
                        )
                      }
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                    >
                      <option value="Published">Published</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Archived">Archived</option>
                    </select>

                    <label className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2 text-xs font-bold cursor-pointer">
                      <Upload className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>
                        {uploading
                          ? "Uploading..."
                          : "Upload Custom Thumbnail / Photos (Cloudinary)"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleUploadCommunityPhotos}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  {postImages.length > 0 && (
                    <p className="text-[11px] font-semibold text-[var(--success)]">
                      {postImages.length} photo(s) attached
                    </p>
                  )}
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    Save Community Post
                  </button>
                </form>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                  <div className="flex items-center gap-2">
                    {(["Published", "Scheduled", "Archived"] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setPostTab(st)}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            postTab === st
                              ? "bg-[var(--primary)] text-white"
                              : "border border-[var(--border)] text-[var(--muted)]"
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                  <div className="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
                    {data.communityPosts
                      .filter((p) => p.status === postTab)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="py-3 flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold line-clamp-2">
                              {p.captionHi}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2">
                              <select
                                value={p.status}
                                onChange={async (e) => {
                                  await fetch("/api/admin/community", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      id: p.id,
                                      status: e.target.value,
                                    }),
                                  });
                                  loadData();
                                }}
                                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px]"
                              >
                                <option value="Published">Published</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Archived">Archived</option>
                              </select>
                              <span className="text-[11px] text-[var(--muted)]">
                                {p.images.length} photo(s)
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/community?id=${p.id}`, {
                                method: "DELETE",
                              });
                              loadData();
                            }}
                            className="p-1.5 text-[var(--danger)]"
                            aria-label="Delete post"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "ebooks" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={handleCreateEbook}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Add E-Book / Monthly PDF
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={ebKind}
                      onChange={(e) =>
                        setEbKind(e.target.value as "ebook" | "monthly")
                      }
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    >
                      <option value="ebook">E-Book</option>
                      <option value="monthly">Monthly PDF</option>
                    </select>
                    <input
                      required
                      placeholder="Subject Tag (e.g. Polity)"
                      value={ebTag}
                      onChange={(e) => setEbTag(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    required
                    placeholder="Title (Hindi)"
                    value={ebTitleHi}
                    onChange={(e) => setEbTitleHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Title (English)"
                    value={ebTitleEn}
                    onChange={(e) => setEbTitleEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Subtitle / Description"
                    value={ebSub}
                    onChange={(e) => setEbSub(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-3 gap-3 items-center">
                    <input
                      type="number"
                      min={1}
                      value={ebPages}
                      onChange={(e) => setEbPages(Number(e.target.value))}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      placeholder="Pages"
                    />
                    <label className="inline-flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={ebPaid}
                        onChange={(e) => setEbPaid(e.target.checked)}
                      />
                      Paid PDF?
                    </label>
                    {ebPaid && (
                      <input
                        type="number"
                        min={1}
                        value={ebPrice}
                        onChange={(e) => setEbPrice(Number(e.target.value))}
                        placeholder="Price INR"
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      required
                      placeholder="PDF URL (or upload via Cloudinary)"
                      value={ebPdfUrl}
                      onChange={(e) => setEbPdfUrl(e.target.value)}
                      className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-xs font-bold cursor-pointer shrink-0">
                      <FileText className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>{uploading ? "..." : "Upload PDF"}</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleUploadPdf}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    Save E-Book / PDF
                  </button>
                </form>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                  <h2 className="text-base font-extrabold">
                    E-Books &amp; Monthly PDFs ({data.ebooks.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
                    {data.ebooks.map((b) => (
                      <div
                        key={b.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">
                            {b.titleEn}
                          </p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {b.kind} · {b.subjectTag}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              const nextPaid = !b.isPaid;
                              await fetch("/api/admin/ebooks", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  id: b.id,
                                  isPaid: nextPaid,
                                  priceInr: nextPaid ? b.priceInr || 49 : 0,
                                }),
                              });
                              flash("Pricing updated.");
                              loadData();
                            }}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                              b.isPaid
                                ? "border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--primary)]"
                                : "border-[var(--border)] text-[var(--muted)]"
                            }`}
                          >
                            {b.isPaid ? "Paid" : "Free"}
                          </button>
                          {b.isPaid && (
                            <input
                              type="number"
                              min={1}
                              defaultValue={b.priceInr || 49}
                              onBlur={async (e) => {
                                const val = Number(e.target.value);
                                if (val > 0 && val !== b.priceInr) {
                                  await fetch("/api/admin/ebooks", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      id: b.id,
                                      isPaid: true,
                                      priceInr: val,
                                    }),
                                  });
                                  flash(`Updated price to ₹${val}.`);
                                  loadData();
                                }
                              }}
                              aria-label="Price in INR"
                              className="w-16 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-xs font-bold tabular-nums"
                            />
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/ebooks?id=${b.id}`, {
                                method: "DELETE",
                              });
                              loadData();
                            }}
                            className="p-1.5 text-[var(--danger)]"
                            aria-label="Delete E-Book"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "exams" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={handleCreateExam}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">Add Exam Entry</h2>
                  <input
                    required
                    placeholder="Exam Name (e.g. MP Police SI, ASI, Constable)"
                    value={exName}
                    onChange={(e) => setExName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Conducting Body"
                      value={exBody}
                      onChange={(e) => setExBody(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <input
                      required
                      placeholder="Category (MP Police / Railways / UP Police)"
                      value={exCat}
                      onChange={(e) => setExCat(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={exStatus}
                      onChange={(e) =>
                        setExStatus(
                          e.target.value as
                            | "Open"
                            | "Notification Soon"
                            | "Upcoming"
                        )
                      }
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    >
                      <option value="Open">Open</option>
                      <option value="Notification Soon">Notification Soon</option>
                      <option value="Upcoming">Upcoming</option>
                    </select>
                    <input
                      required
                      placeholder="Expected Date (e.g. Q2 2027)"
                      value={exDate}
                      onChange={(e) => setExDate(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {QUALIFICATION_OPTIONS.map((q) => {
                      const checked = exQuals.includes(q.id);
                      return (
                        <label
                          key={q.id}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setExQuals((prev) =>
                                checked
                                  ? prev.filter((x) => x !== q.id)
                                  : [...prev, q.id]
                              )
                            }
                          />
                          {q.labelEn}
                        </label>
                      );
                    })}
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    Add Exam
                  </button>
                </form>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                  <h2 className="text-base font-extrabold">
                    Exam Calendar ({data.exams.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
                    {data.exams.map((ex) => (
                      <div
                        key={ex.id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">
                            {ex.examName}
                          </p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {ex.status} · {ex.expectedDate}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/exams?id=${ex.id}`, {
                              method: "DELETE",
                            });
                            loadData();
                          }}
                          className="p-1.5 text-[var(--danger)]"
                          aria-label="Delete exam"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "videos" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch("/api/admin/videos", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        youtubeId: vidId,
                        youtubeUrl: vidUrl,
                        titleHi: vidTitleHi,
                        titleEn: vidTitleEn,
                        tag: vidTag,
                        duration: vidDur,
                        descriptionHi: vidDesc,
                        descriptionEn: vidDesc,
                      }),
                    });
                    if (res.ok) {
                      flash("Video class added.");
                      setVidId("");
                      setVidUrl("");
                      setVidTitleHi("");
                      setVidTitleEn("");
                      setVidDesc("");
                      loadData();
                    } else {
                      flash("Failed to add video.", true);
                    }
                  }}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">Add YouTube Video Class</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="YouTube Video ID (e.g. Cs9PqZAciEI)"
                      value={vidId}
                      onChange={(e) => setVidId(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <input
                      required
                      type="url"
                      placeholder="Full YouTube URL"
                      value={vidUrl}
                      onChange={(e) => setVidUrl(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    required
                    placeholder="Title (Hindi)"
                    value={vidTitleHi}
                    onChange={(e) => setVidTitleHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Title (English)"
                    value={vidTitleEn}
                    onChange={(e) => setVidTitleEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Tag (e.g. YouTube Class)"
                      value={vidTag}
                      onChange={(e) => setVidTag(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <input
                      required
                      placeholder="Duration (e.g. 18:40)"
                      value={vidDur}
                      onChange={(e) => setVidDur(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Short Description"
                    value={vidDesc}
                    onChange={(e) => setVidDesc(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    Publish Video Class
                  </button>
                </form>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                  <h2 className="text-base font-extrabold">
                    Video Classes ({data.videos?.length ?? 0})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
                    {(data.videos || []).map((v) => (
                      <div
                        key={v.id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{v.titleEn}</p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {v.tag} · {v.duration}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/videos?id=${v.id}`, {
                              method: "DELETE",
                            });
                            loadData();
                          }}
                          className="p-1.5 text-[var(--danger)]"
                          aria-label="Delete video"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "typing" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Typing Plans Manager */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                    <h2 className="text-base font-extrabold">
                      Typing Pro Plans ({typingPlans.length})
                    </h2>
                    <div className="divide-y divide-[var(--border)]">
                      {typingPlans.map((p) => (
                        <div
                          key={p.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-extrabold">{p.title}</p>
                            <p className="text-[11px] text-[var(--muted)] tabular-nums">
                              {p.durationDays} days · ₹{p.price} (MRP ₹
                              {p.originalPrice})
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              defaultValue={p.price}
                              onBlur={async (e) => {
                                const val = Number(e.target.value);
                                if (val > 0 && val !== p.price) {
                                  await fetch("/api/admin/typing", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      id: p.id,
                                      price: val,
                                      originalPrice: p.originalPrice,
                                      discountBadge: p.discountBadge || "",
                                      isActive: p.isActive,
                                      isPopular: p.isPopular,
                                    }),
                                  });
                                  flash(`Updated ${p.title} price to ₹${val}.`);
                                  loadData();
                                }
                              }}
                              aria-label="Plan price"
                              className="w-16 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-bold tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch("/api/admin/typing", {
                                  method: "PATCH",
                                  headers: {
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    id: p.id,
                                    price: p.price,
                                    originalPrice: p.originalPrice,
                                    discountBadge: p.discountBadge || "",
                                    isActive: !p.isActive,
                                    isPopular: p.isPopular,
                                  }),
                                });
                                flash("Plan status updated.");
                                loadData();
                              }}
                              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                                p.isActive
                                  ? "bg-[var(--success-bg)] text-[var(--success)]"
                                  : "border border-[var(--border)] text-[var(--muted)]"
                              }`}
                            >
                              {p.isActive ? "Active" : "Disabled"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Daily Coupon Manager */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const endOfDay = new Date();
                      endOfDay.setHours(23, 59, 59, 999);
                      const res = await fetch("/api/admin/typing", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          code: couponCode,
                          discountType: couponType,
                          discountPercent: couponType === "percent" ? couponPct : 0,
                          flatOffInr: couponType === "flat" ? couponFlat : 0,
                          scope: couponScope,
                          selectedItemIds: [],
                          validUntil: endOfDay.toISOString(),
                          isActive: couponActive,
                          requireCouponBeforeCheckout: couponReq,
                        }),
                      });
                      if (res.ok) {
                        flash("Daily coupon updated.");
                        loadData();
                      } else {
                        flash("Failed to save coupon.", true);
                      }
                    }}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                  >
                    <h2 className="text-base font-extrabold">
                      Universal Coupon Manager
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">
                          Coupon Code
                        </label>
                        <input
                          required
                          value={couponCode}
                          onChange={(e) =>
                            setCouponCode(e.target.value.toUpperCase())
                          }
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">
                          Scope
                        </label>
                        <select
                          value={couponScope}
                          onChange={(e) =>
                            setCouponScope(
                              e.target.value as
                                | "all"
                                | "ebooks"
                                | "typing"
                                | "selected"
                            )
                          }
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                        >
                          <option value="all">All Paid Items</option>
                          <option value="ebooks">E-Books &amp; PDFs Only</option>
                          <option value="typing">Typing Plans Only</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">
                          Discount Type
                        </label>
                        <select
                          value={couponType}
                          onChange={(e) =>
                            setCouponType(e.target.value as "percent" | "flat")
                          }
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                        >
                          <option value="percent">Percentage (%)</option>
                          <option value="flat">Flat INR (₹)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">
                          {couponType === "percent" ? "Discount %" : "Flat ₹ Off"}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={couponType === "percent" ? 90 : 10000}
                          value={couponType === "percent" ? couponPct : couponFlat}
                          onChange={(e) =>
                            couponType === "percent"
                              ? setCouponPct(Number(e.target.value))
                              : setCouponFlat(Number(e.target.value))
                          }
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={couponActive}
                        onChange={(e) => setCouponActive(e.target.checked)}
                      />
                      Coupon Active Today
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={couponReq}
                        onChange={(e) => setCouponReq(e.target.checked)}
                      />
                      Require &ldquo;Apply Coupon First&rdquo; before checkout
                    </label>
                    <button
                      type="submit"
                      className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                    >
                      Save Coupon
                    </button>
                  </form>
                </div>

                {/* Typing Passages CRUD */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const res = await fetch("/api/admin/passages", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          category: pasCat,
                          language: pasLang,
                          title: pasTitle,
                          targetWpm: 35,
                          isFreeDemo: pasFree,
                          text: pasText,
                        }),
                      });
                      if (res.ok) {
                        flash("Typing passage added.");
                        setPasTitle("");
                        setPasText("");
                        loadData();
                      } else {
                        flash("Failed to add typing passage.", true);
                      }
                    }}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                  >
                    <h2 className="text-base font-extrabold">Add Typing Passage</h2>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={pasCat}
                        onChange={(e) =>
                          setPasCat(e.target.value as TypingExamCategory)
                        }
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                      >
                        {TYPING_EXAM_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        value={pasLang}
                        onChange={(e) =>
                          setPasLang(e.target.value as "en" | "hi")
                        }
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                      >
                        <option value="en">English</option>
                        <option value="hi">Hindi (हिंदी)</option>
                      </select>
                    </div>
                    <input
                      required
                      placeholder="Passage Title"
                      value={pasTitle}
                      onChange={(e) => setPasTitle(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Paste full typing passage text..."
                      value={pasText}
                      onChange={(e) => setPasText(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <label className="flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={pasFree}
                        onChange={(e) => setPasFree(e.target.checked)}
                      />
                      Free Demo Passage?
                    </label>
                    <button
                      type="submit"
                      className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                    >
                      Save Passage
                    </button>
                  </form>

                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                    <h2 className="text-base font-extrabold">
                      Typing Passages ({typingPassages.length})
                    </h2>
                    <div className="divide-y divide-[var(--border)] max-h-72 overflow-y-auto">
                      {typingPassages.map((pas) => (
                        <div
                          key={pas.id}
                          className="py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {pas.title}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {pas.category} · {pas.language.toUpperCase()} ·{" "}
                              {pas.isFreeDemo ? "Free Demo" : "Pro"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/passages?id=${pas.id}`, {
                                method: "DELETE",
                              });
                              loadData();
                            }}
                            className="p-1.5 text-[var(--danger)]"
                            aria-label="Delete passage"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pending Manual UPI Approvals */}
                {pendingUpiUsers.length > 0 && (
                  <div className="rounded-2xl border border-[var(--amber)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                    <h2 className="text-base font-extrabold text-[var(--amber)]">
                      Pending UPI UTR Verifications ({pendingUpiUsers.length})
                    </h2>
                    <div className="divide-y divide-[var(--border)]">
                      {pendingUpiUsers.map((u) => (
                        <div
                          key={u.id}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-bold">
                              {u.name} ({u.email})
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {u.typingSubscription?.planTitle} ·{" "}
                              {u.typingSubscription?.paymentRef}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch("/api/admin/typing", {
                                  method: "PATCH",
                                  headers: {
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    userId: u.id,
                                    approve: true,
                                    durationDays: 30,
                                  }),
                                });
                                flash(`Activated ${u.email}`);
                                loadData();
                              }}
                              className="rounded-full bg-[var(--success)] px-3 py-1 text-xs font-bold text-white"
                            >
                              Approve &amp; Activate
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch("/api/admin/typing", {
                                  method: "PATCH",
                                  headers: {
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    userId: u.id,
                                    approve: false,
                                  }),
                                });
                                loadData();
                              }}
                              className="rounded-full bg-[var(--danger)] px-3 py-1 text-xs font-bold text-white"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === "settings" && (
              <form
                onSubmit={handleSaveSettings}
                className="max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-6 sky-shadow"
              >
                <div>
                  <h2 className="text-base font-extrabold">
                    Social Links, Contact &amp; UPI Backup Settings
                  </h2>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        required
                        value={setEmail}
                        onChange={(e) => setSetEmail(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Telegram URL
                      </label>
                      <input
                        type="url"
                        required
                        value={setTg}
                        onChange={(e) => setSetTg(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        YouTube URL
                      </label>
                      <input
                        type="url"
                        required
                        value={setYt}
                        onChange={(e) => setSetYt(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Instagram URL
                      </label>
                      <input
                        type="url"
                        value={setIg}
                        onChange={(e) => setSetIg(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        WhatsApp Channel URL
                      </label>
                      <input
                        type="url"
                        value={setWa}
                        onChange={(e) => setSetWa(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Manual UPI ID (Backup)
                      </label>
                      <input
                        type="text"
                        value={setUpiId}
                        onChange={(e) => setSetUpiId(e.target.value)}
                        placeholder="e.g. inspire@upi"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Moving Headlines / Ticker Manager */}
                <div className="border-t border-[var(--border)] pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold">
                      Moving Headlines / Ticker Manager
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setTickerItems((prev) => [
                          ...prev,
                          {
                            id: `tk-${Date.now()}`,
                            text: "New Breaking Update",
                            link: "/#today",
                            enabled: true,
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Headline
                    </button>
                  </div>
                  <div className="space-y-2">
                    {tickerItems.map((tk, idx) => (
                      <div
                        key={tk.id}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5"
                      >
                        <input
                          type="checkbox"
                          checked={tk.enabled}
                          onChange={(e) =>
                            setTickerItems((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? { ...x, enabled: e.target.checked }
                                  : x
                              )
                            )
                          }
                          aria-label="Enable ticker"
                        />
                        <input
                          value={tk.text}
                          onChange={(e) =>
                            setTickerItems((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, text: e.target.value } : x
                              )
                            )
                          }
                          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                        <input
                          value={tk.link}
                          onChange={(e) =>
                            setTickerItems((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, link: e.target.value } : x
                              )
                            )
                          }
                          placeholder="/#today"
                          className="w-32 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setTickerItems((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="p-1 text-[var(--danger)]"
                          aria-label="Remove headline"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Homepage Section Visibility Toggles */}
                <div className="border-t border-[var(--border)] pt-5 space-y-3">
                  <h3 className="text-sm font-extrabold">
                    Homepage Section Visibility Toggles
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(
                      Object.keys(sectionVis) as (keyof SectionVisibilityData)[]
                    ).map((key) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold capitalize"
                      >
                        <input
                          type="checkbox"
                          checked={sectionVis[key]}
                          onChange={(e) =>
                            setSectionVis((prev) => ({
                              ...prev,
                              [key]: e.target.checked,
                            }))
                          }
                        />
                        {key}
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-bold text-white btn-primary-tactile"
                >
                  Save All Site Settings
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
