"use client";

import React, {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileText,
  HelpCircle,
  Keyboard,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Newspaper,
  PlayCircle,
  Plus,
  Radio,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  DEFAULT_DISCLAIMER_EN,
  DEFAULT_DISCLAIMER_HI,
  DEFAULT_SITE_SETTINGS,
  ExamAlertType,
  QUALIFICATION_OPTIONS,
  QualificationLevel,
  SectionVisibilityData,
  TEST_SERIES_CATEGORIES,
  TestSeriesItem,
  TickerItemData,
} from "@/data/mockContent";
import { TYPING_EXAM_CATEGORIES, TypingExamCategory } from "@/data/typingData";
import { normalizeDocxText } from "@/lib/validators";
import { useGlobalLang } from "@/lib/useGlobalLang";
import { ADMIN_TOUR_STORAGE_KEY, getAdminUiText } from "@/lib/adminI18n";
import {
  AdminGuideModal,
  AdminTabGuideCard,
} from "@/components/AdminGuideModal";
import { ADMIN_SPOTLIGHT_TOURS } from "@/lib/adminSpotlightData";
import { AdminSpotlightTour } from "@/components/AdminSpotlightTour";

type AdminTab =
  | "overview"
  | "articles"
  | "community"
  | "ebooks"
  | "videos"
  | "exams"
  | "typing"
  | "orders"
  | "users"
  | "quiz"
  | "test-series"
  | "settings";

const DEFAULT_INSTAGRAM_URL = "https://www.instagram.com/inspire_current_study01";

interface AdminOverviewData {
  stats: {
    articles: number;
    communityPosts: number;
    ebooks: number;
    users: number;
    paidOrders: number;
    revenueInr?: number;
    activeTypingPro?: number;
    typingPassages?: number;
    testSeries?: number;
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
    category?: "Inspiration" | "Akashvani" | "Exam Alert" | "Current Affairs";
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
    titleHi?: string;
    titleEn: string;
    subtitle?: string;
    isPaid: boolean;
    priceInr: number;
    pages: number;
    pdfUrl?: string;
    coverImageUrl?: string;
    previewImages?: string[];
  }[];
  exams: {
    id: string;
    slug?: string;
    examName: string;
    conductingBody?: string;
    alertType?: ExamAlertType;
    status: string;
    expectedDate: string;
    categoryTag?: string;
    qualifications: QualificationLevel[];
    startDate?: string;
    lastDateToApply?: string;
    feeLastDate?: string;
    correctionDate?: string;
    examDate?: string;
    admitCardDate?: string;
    resultDate?: string;
    feeGenObcEws?: string;
    feeScStFemale?: string;
    paymentMode?: string;
    totalPosts?: string;
    ageLimit?: string;
    eligibilityNote?: string;
    documentsRequired?: string[];
    applyOnlineUrl?: string;
    notificationPdfUrl?: string;
    syllabusPdfUrl?: string;
    officialWebsiteUrl?: string;
    admitCardUrl?: string;
    resultUrl?: string;
  }[];
  videos?: {
    id: string;
    youtubeId: string;
    youtubeUrl?: string;
    titleHi?: string;
    titleEn: string;
    tag: string;
    duration: string;
    descriptionHi?: string;
    descriptionEn?: string;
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
    bottomDisclaimerEnabled?: boolean;
    bottomDisclaimerEn?: string;
    bottomDisclaimerHi?: string;
    sectionVisibility?: SectionVisibilityData;
  } | null;
}

interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  resourceType: "image" | "raw";
  deliveryType: "upload" | "authenticated";
}

function normalizeUploadMime(file: File, resourceType: "image" | "raw"): string {
  const rawType = (file.type || "").toLowerCase().trim();
  if (rawType === "image/jpg") return "image/jpeg";
  if (rawType) return rawType;
  const name = file.name.toLowerCase();
  if (resourceType === "image") {
    if (name.endsWith(".png")) return "image/png";
    if (name.endsWith(".webp")) return "image/webp";
    if (name.endsWith(".avif")) return "image/avif";
    if (name.endsWith(".gif")) return "image/gif";
    return "image/jpeg";
  }
  if (name.endsWith(".ppt")) return "application/vnd.ms-powerpoint";
  if (name.endsWith(".pptx")) {
    return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
  }
  return "application/pdf";
}

async function compressOversizedImage(file: File): Promise<File> {
  if (file.size <= 4 * 1024 * 1024 || typeof document === "undefined") {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1920;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const outName = file.name.replace(/\.[^.]+$/, ".jpg");
          resolve(new File([blob], outName, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

async function uploadDirectToCloudinary(
  file: File,
  folder: "articles" | "community" | "ebooks" | "covers" | "previews",
  resourceType: "image" | "raw",
  isPaid = false
): Promise<CloudinaryUploadResult> {
  const preparedFile =
    resourceType === "image" ? await compressOversizedImage(file) : file;
  const mimeType = normalizeUploadMime(preparedFile, resourceType);

  const sigRes = await fetch("/api/admin/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder,
      resourceType,
      isPaid,
      mimeType,
      fileSizeBytes: preparedFile.size,
    }),
  });
  const sigData = (await sigRes.json()) as {
    cloudName?: string;
    apiKey?: string;
    timestamp?: number;
    signature?: string;
    folder?: string;
    resourceType?: string;
    deliveryType?: "upload" | "authenticated";
    error?: string;
  };
  if (!sigRes.ok || !sigData.signature || !sigData.cloudName) {
    throw new Error(sigData.error || "Upload signature failed.");
  }

  const deliveryType = sigData.deliveryType || "upload";
  const form = new FormData();
  form.append("file", preparedFile);
  form.append("api_key", sigData.apiKey!);
  form.append("timestamp", String(sigData.timestamp!));
  form.append("signature", sigData.signature);
  form.append("folder", sigData.folder!);
  form.append("type", deliveryType);

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${sigData.cloudName}/${resourceType}/upload`,
    { method: "POST", body: form }
  );
  const uploadJson = (await uploadRes.json()) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };
  if (!uploadRes.ok || !uploadJson.secure_url) {
    throw new Error(uploadJson.error?.message || "Cloudinary upload failed.");
  }
  return {
    secureUrl: uploadJson.secure_url,
    publicId: uploadJson.public_id || "",
    resourceType,
    deliveryType,
  };
}

export function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lang, toggleLang] = useGlobalLang();
  const t = getAdminUiText(lang);
  const [guideManualOpen, setGuideManualOpen] = useState(false);
  const tourCompleted = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      window.addEventListener("ics-admin-tour-change", cb);
      return () => {
        window.removeEventListener("storage", cb);
        window.removeEventListener("ics-admin-tour-change", cb);
      };
    },
    () => {
      try {
        return localStorage.getItem(ADMIN_TOUR_STORAGE_KEY) === "1";
      } catch {
        return true;
      }
    },
    () => true
  );
  const guideOpen = guideManualOpen || !tourCompleted;
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [listSearch, setListSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<{
    label: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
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
  const [artCoverPublicId, setArtCoverPublicId] = useState("");
  const [artHeadHi, setArtHeadHi] = useState("");
  const [artHeadEn, setArtHeadEn] = useState("");
  const [artSumHi, setArtSumHi] = useState("");
  const [artSumEn, setArtSumEn] = useState("");
  const [artKeyHi, setArtKeyHi] = useState("");
  const [artKeyEn, setArtKeyEn] = useState("");

  // Community form
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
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
  const [postImagePublicIds, setPostImagePublicIds] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // E-Book form
  const [editingEbookId, setEditingEbookId] = useState<string | null>(null);
  const [ebKind, setEbKind] = useState<"ebook" | "monthly">("ebook");
  const [ebTag, setEbTag] = useState("");
  const [ebTitleHi, setEbTitleHi] = useState("");
  const [ebTitleEn, setEbTitleEn] = useState("");
  const [ebSub, setEbSub] = useState("");
  const [ebPages, setEbPages] = useState(80);
  const [ebPaid, setEbPaid] = useState(false);
  const [ebPrice, setEbPrice] = useState(49);
  const [ebPdfUrl, setEbPdfUrl] = useState("");
  const [ebFilePublicId, setEbFilePublicId] = useState("");
  const [ebFileDeliveryType, setEbFileDeliveryType] = useState<
    "upload" | "authenticated" | "private"
  >("upload");
  const [ebCoverUrl, setEbCoverUrl] = useState("");
  const [ebCoverPublicId, setEbCoverPublicId] = useState("");
  const [ebPreviewImages, setEbPreviewImages] = useState<string[]>([]);

  // Exam / Job Alert form
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [exSlug, setExSlug] = useState("");
  const [exName, setExName] = useState("");
  const [exBody, setExBody] = useState("");
  const [exAlertType, setExAlertType] = useState<ExamAlertType>("Latest Job");
  const [exStatus, setExStatus] = useState<
    "Open" | "Notification Soon" | "Upcoming" | "Closed"
  >("Open");
  const [exDate, setExDate] = useState("");
  const [exCat, setExCat] = useState("MP Police");
  const [exQuals, setExQuals] = useState<QualificationLevel[]>(["12th Pass"]);
  const [exStartDate, setExStartDate] = useState("");
  const [exLastDate, setExLastDate] = useState("");
  const [exFeeLastDate, setExFeeLastDate] = useState("");
  const [exCorrectionDate, setExCorrectionDate] = useState("");
  const [exExamDate, setExExamDate] = useState("");
  const [exAdmitDate, setExAdmitDate] = useState("");
  const [exResultDate, setExResultDate] = useState("");
  const [exFeeGen, setExFeeGen] = useState("");
  const [exFeeSc, setExFeeSc] = useState("");
  const [exPayMode, setExPayMode] = useState("");
  const [exTotalPosts, setExTotalPosts] = useState("");
  const [exAgeLimit, setExAgeLimit] = useState("");
  const [exEligibilityNote, setExEligibilityNote] = useState("");
  const [exDocs, setExDocs] = useState("");
  const [exApplyUrl, setExApplyUrl] = useState("");
  const [exNotifPdfUrl, setExNotifPdfUrl] = useState("");
  const [exSyllabusUrl, setExSyllabusUrl] = useState("");
  const [exOfficialUrl, setExOfficialUrl] = useState("");
  const [exAdmitUrl, setExAdmitUrl] = useState("");
  const [exResultUrl, setExResultUrl] = useState("");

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
  const [coupons, setCoupons] = useState<
    {
      id: string;
      code: string;
      discountType: "percent" | "flat";
      discountPercent: number;
      flatOffInr: number;
      scope: "all" | "ebooks" | "typing" | "selected";
      validUntil: string;
      isActive: boolean;
      requireCouponBeforeCheckout: boolean;
    }[]
  >([]);
  const [editingCouponCode, setEditingCouponCode] = useState<string | null>(null);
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
    {
      id: string;
      category: string;
      language: string;
      title: string;
      targetWpm?: number;
      isFreeDemo: boolean;
      text?: string;
    }[]
  >([]);
  const [editingPassageId, setEditingPassageId] = useState<string | null>(null);
  const [pasCat, setPasCat] = useState<TypingExamCategory>("SSC CGL/CHSL");
  const [pasLang, setPasLang] = useState<"en" | "hi">("en");
  const [pasTitle, setPasTitle] = useState("");
  const [pasText, setPasText] = useState("");
  const [pasFree, setPasFree] = useState(false);

  // Video Class state
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [vidId, setVidId] = useState("");
  const [vidUrl, setVidUrl] = useState("");
  const [vidTitleHi, setVidTitleHi] = useState("");
  const [vidTitleEn, setVidTitleEn] = useState("");
  const [vidTag, setVidTag] = useState("YouTube Class");
  const [vidDur, setVidDur] = useState("18:00");
  const [vidDesc, setVidDesc] = useState("");

  // Orders & Payments state
  const [ebookOrders, setEbookOrders] = useState<
    {
      id: string;
      userName: string;
      userEmail: string;
      ebookTitle: string;
      amountInr: number;
      razorpayOrderId: string;
      razorpayPaymentId: string;
      status: "created" | "paid" | "failed";
      createdAt: string;
    }[]
  >([]);
  const [typingOrders, setTypingOrders] = useState<
    {
      id: string;
      name: string;
      email: string;
      planTitle: string;
      status: "active" | "pending_upi" | "expired";
      paymentRef: string;
      expiresAt: string | null;
      updatedAt: string;
    }[]
  >([]);

  // Users & Subscribers state
  const [adminUsers, setAdminUsers] = useState<
    {
      id: string;
      name: string;
      email: string;
      phone: string;
      role: string;
      isVerified: boolean;
      typingSubscription: {
        planTitle: string;
        status: "active" | "pending_upi" | "expired";
        expiresAt: string | null;
        paymentRef: string;
      } | null;
      createdAt: string;
    }[]
  >([]);
  const [subscribers, setSubscribers] = useState<
    {
      id: string;
      contact: string;
      channel: "email" | "whatsapp";
      active: boolean;
      createdAt: string;
    }[]
  >([]);

  // Daily Quiz state
  const [quizzes, setQuizzes] = useState<
    {
      id: string;
      topicTag: string;
      quizDate?: string;
      questionHi: string;
      questionEn: string;
      options: { hi: string; en: string }[];
      correctIndex: number;
      explanationHi: string;
      explanationEn: string;
      active: boolean;
    }[]
  >([]);
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [qzTag, setQzTag] = useState("Current Affairs");
  const [qzDate, setQzDate] = useState("");
  const [qzHi, setQzHi] = useState("");
  const [qzEn, setQzEn] = useState("");
  const [qzOpt0Hi, setQzOpt0Hi] = useState("");
  const [qzOpt0En, setQzOpt0En] = useState("");
  const [qzOpt1Hi, setQzOpt1Hi] = useState("");
  const [qzOpt1En, setQzOpt1En] = useState("");
  const [qzOpt2Hi, setQzOpt2Hi] = useState("");
  const [qzOpt2En, setQzOpt2En] = useState("");
  const [qzOpt3Hi, setQzOpt3Hi] = useState("");
  const [qzOpt3En, setQzOpt3En] = useState("");
  const [qzCorrect, setQzCorrect] = useState(0);
  const [qzExpHi, setQzExpHi] = useState("");
  const [qzExpEn, setQzExpEn] = useState("");
  const [qzActive, setQzActive] = useState(true);

  // Test Series state
  const [testSeriesList, setTestSeriesList] = useState<TestSeriesItem[]>([]);
  const [editingTsId, setEditingTsId] = useState<string | null>(null);
  const [tsTitleEn, setTsTitleEn] = useState("");
  const [tsTitleHi, setTsTitleHi] = useState("");
  const [tsCategory, setTsCategory] = useState<string>(TEST_SERIES_CATEGORIES[0]);
  const [tsDescEn, setTsDescEn] = useState("");
  const [tsDescHi, setTsDescHi] = useState("");
  const [tsTestCount, setTsTestCount] = useState(15);
  const [tsDuration, setTsDuration] = useState(60);
  const [tsIsPro, setTsIsPro] = useState(false);
  const [tsTargetUrl, setTsTargetUrl] = useState("/quiz");
  const [tsSortOrder, setTsSortOrder] = useState(0);
  const [tsActive, setTsActive] = useState(true);

  const resetTsForm = () => {
    setEditingTsId(null);
    setTsTitleEn("");
    setTsTitleHi("");
    setTsCategory(TEST_SERIES_CATEGORIES[0]);
    setTsDescEn("");
    setTsDescHi("");
    setTsTestCount(15);
    setTsDuration(60);
    setTsIsPro(false);
    setTsTargetUrl("/quiz");
    setTsSortOrder(0);
    setTsActive(true);
  };

  // Settings form
  const [setEmail, setSetEmail] = useState("Inspirecurrentstudy01@gmail.com");
  const [setTg, setSetTg] = useState("https://t.me/InspireCurrentStudy");
  const [setYt, setSetYt] = useState(
    "https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w"
  );
  const [setIg, setSetIg] = useState(DEFAULT_INSTAGRAM_URL);
  const [setWa, setSetWa] = useState("");
  const [setUpiId, setSetUpiId] = useState("");
  const [setUpiQr, setSetUpiQr] = useState("");
  const [tickerItems, setTickerItems] = useState<TickerItemData[]>(
    DEFAULT_SITE_SETTINGS.tickerItems!
  );
  const [disclaimerEnabled, setDisclaimerEnabled] = useState(true);
  const [disclaimerEn, setDisclaimerEn] = useState(DEFAULT_DISCLAIMER_EN);
  const [disclaimerHi, setDisclaimerHi] = useState(DEFAULT_DISCLAIMER_HI);
  const [sectionVis, setSectionVis] = useState<SectionVisibilityData>(
    DEFAULT_SITE_SETTINGS.sectionVisibility!
  );
  const router = useRouter();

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
        setSetIg(json.settings.instagramUrl || DEFAULT_INSTAGRAM_URL);
        setSetWa(json.settings.whatsappChannelUrl || "");
        setSetUpiId(json.settings.upiId || "");
        setSetUpiQr(json.settings.upiQrUrl || "");
        if (json.settings.tickerItems?.length) {
          setTickerItems(json.settings.tickerItems);
        }
        setDisclaimerEnabled(json.settings.bottomDisclaimerEnabled !== false);
        setDisclaimerEn(
          json.settings.bottomDisclaimerEn || DEFAULT_DISCLAIMER_EN
        );
        setDisclaimerHi(
          json.settings.bottomDisclaimerHi || DEFAULT_DISCLAIMER_HI
        );
        if (json.settings.sectionVisibility) {
          setSectionVis(json.settings.sectionVisibility);
        }
      }
      const [typRes, ordRes, usrRes, qzRes, tsRes] = await Promise.all([
        fetch("/api/admin/typing"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/users"),
        fetch("/api/admin/quiz"),
        fetch("/api/admin/test-series"),
      ]);
      if (typRes.ok) {
        const typJson = (await typRes.json()) as {
          plans?: typeof typingPlans;
          passages?: typeof typingPassages;
          coupons?: typeof coupons;
          pendingUpiUsers?: typeof pendingUpiUsers;
        };
        if (typJson.plans) setTypingPlans(typJson.plans);
        if (typJson.passages) setTypingPassages(typJson.passages);
        if (typJson.pendingUpiUsers)
          setPendingUpiUsers(typJson.pendingUpiUsers);
        if (typJson.coupons) setCoupons(typJson.coupons);
      }
      if (ordRes.ok) {
        const ordJson = (await ordRes.json()) as {
          ebookOrders?: typeof ebookOrders;
          typingOrders?: typeof typingOrders;
        };
        if (ordJson.ebookOrders) setEbookOrders(ordJson.ebookOrders);
        if (ordJson.typingOrders) setTypingOrders(ordJson.typingOrders);
      }
      if (usrRes.ok) {
        const usrJson = (await usrRes.json()) as {
          users?: typeof adminUsers;
          subscribers?: typeof subscribers;
        };
        if (usrJson.users) setAdminUsers(usrJson.users);
        if (usrJson.subscribers) setSubscribers(usrJson.subscribers);
      }
      if (qzRes.ok) {
        const qzJson = (await qzRes.json()) as { quizzes?: typeof quizzes };
        if (qzJson.quizzes) setQuizzes(qzJson.quizzes);
      }
      if (tsRes.ok) {
        const tsJson = (await tsRes.json()) as {
          testSeries?: TestSeriesItem[];
        };
        if (tsJson.testSeries) setTestSeriesList(tsJson.testSeries);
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
          setSetIg(json.settings.instagramUrl || DEFAULT_INSTAGRAM_URL);
          setSetWa(json.settings.whatsappChannelUrl || "");
          setSetUpiId(json.settings.upiId || "");
          setSetUpiQr(json.settings.upiQrUrl || "");
          if (json.settings.tickerItems?.length) {
            setTickerItems(json.settings.tickerItems);
          }
          setDisclaimerEnabled(json.settings.bottomDisclaimerEnabled !== false);
          setDisclaimerEn(
            json.settings.bottomDisclaimerEn || DEFAULT_DISCLAIMER_EN
          );
          setDisclaimerHi(
            json.settings.bottomDisclaimerHi || DEFAULT_DISCLAIMER_HI
          );
          if (json.settings.sectionVisibility) {
            setSectionVis(json.settings.sectionVisibility);
          }
        }
        const [typRes, ordRes, usrRes, qzRes, tsRes] = await Promise.all([
          fetch("/api/admin/typing"),
          fetch("/api/admin/orders"),
          fetch("/api/admin/users"),
          fetch("/api/admin/quiz"),
          fetch("/api/admin/test-series"),
        ]);
        if (!active) return;
        if (typRes.ok) {
          const typJson = (await typRes.json()) as {
            plans?: typeof typingPlans;
            passages?: typeof typingPassages;
            coupons?: typeof coupons;
            pendingUpiUsers?: typeof pendingUpiUsers;
          };
          if (typJson.plans) setTypingPlans(typJson.plans);
          if (typJson.passages) setTypingPassages(typJson.passages);
          if (typJson.pendingUpiUsers)
            setPendingUpiUsers(typJson.pendingUpiUsers);
          if (typJson.coupons) setCoupons(typJson.coupons);
        }
        if (ordRes.ok) {
          const ordJson = (await ordRes.json()) as {
            ebookOrders?: typeof ebookOrders;
            typingOrders?: typeof typingOrders;
          };
          if (ordJson.ebookOrders) setEbookOrders(ordJson.ebookOrders);
          if (ordJson.typingOrders) setTypingOrders(ordJson.typingOrders);
        }
        if (usrRes.ok) {
          const usrJson = (await usrRes.json()) as {
            users?: typeof adminUsers;
            subscribers?: typeof subscribers;
          };
          if (usrJson.users) setAdminUsers(usrJson.users);
          if (usrJson.subscribers) setSubscribers(usrJson.subscribers);
        }
        if (qzRes.ok) {
          const qzJson = (await qzRes.json()) as { quizzes?: typeof quizzes };
          if (qzJson.quizzes) setQuizzes(qzJson.quizzes);
        }
        if (tsRes.ok) {
          const tsJson = (await tsRes.json()) as {
            testSeries?: TestSeriesItem[];
          };
          if (tsJson.testSeries) setTestSeriesList(tsJson.testSeries);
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
    setTimeout(() => {
      setStatusMsg("");
      setErrMsg("");
    }, 5000);
  };

  const requestDelete = (
    label: string,
    url: string,
    onAfter?: () => void
  ) => {
    setConfirmDelete({
      label,
      onConfirm: async () => {
        const res = await fetch(url, { method: "DELETE" });
        if (res.ok) {
          onAfter?.();
          flash(`Deleted: ${label}`);
          loadData();
        } else {
          const err = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          flash(err.error || `Failed to delete ${label}.`, true);
        }
      },
    });
  };

  const matchesSearch = (...fields: (string | undefined | null)[]) => {
    const q = listSearch.trim().toLowerCase();
    if (!q) return true;
    return fields.some((f) => (f || "").toLowerCase().includes(q));
  };

  const handleUploadArticleImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadDirectToCloudinary(file, "articles", "image");
      setArtImageUrl(res.secureUrl);
      setArtCoverPublicId(res.publicId);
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
    setArtCoverPublicId("");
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
          ...(artCoverPublicId ? { coverPublicId: artCoverPublicId } : {}),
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
        ...(artCoverPublicId ? { coverPublicId: artCoverPublicId } : {}),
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
      const pids: string[] = [];
      for (const f of files.slice(0, 4)) {
        const res = await uploadDirectToCloudinary(f, "community", "image");
        urls.push(res.secureUrl);
        if (res.publicId) pids.push(res.publicId);
      }
      setPostImages((prev) => [...prev, ...urls]);
      setPostImagePublicIds((prev) => [...prev, ...pids]);
      flash(`Uploaded ${urls.length} image(s) to Cloudinary.`);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const resetPostForm = () => {
    setEditingPostId(null);
    setPostCat("Inspiration");
    setPostCapHi("");
    setPostCapEn("");
    setPostStatus("Published");
    setPostImages([]);
    setPostImagePublicIds([]);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/community", {
      method: editingPostId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editingPostId ? { id: editingPostId } : {}),
        category: postCat,
        captionHi: postCapHi,
        captionEn: postCapEn,
        images: postImages,
        ...(postImagePublicIds.length > 0
          ? { imagePublicIds: postImagePublicIds }
          : {}),
        status: postStatus,
      }),
    });
    if (res.ok) {
      flash(editingPostId ? "Community post updated." : "Community post saved.");
      resetPostForm();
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
      const res = await uploadDirectToCloudinary(file, "ebooks", "raw", ebPaid);
      setEbPdfUrl(res.secureUrl);
      setEbFilePublicId(res.publicId);
      setEbFileDeliveryType(res.deliveryType);
      flash(
        ebPaid
          ? "Paid PDF/PPT uploaded privately (authenticated) to Cloudinary."
          : "Free PDF/PPT uploaded to Cloudinary."
      );
    } catch (err) {
      flash(err instanceof Error ? err.message : "PDF upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadEbookCover = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadDirectToCloudinary(file, "covers", "image");
      setEbCoverUrl(res.secureUrl);
      setEbCoverPublicId(res.publicId);
      flash("Cover thumbnail uploaded to Cloudinary.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Cover upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadEbookPreview = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const f of files.slice(0, 2)) {
        const res = await uploadDirectToCloudinary(f, "previews", "image", false);
        urls.push(res.secureUrl);
      }
      setEbPreviewImages((prev) => [...prev, ...urls].slice(0, 2));
      flash(
        lang === "hi"
          ? `${urls.length} सैंपल प्रीव्यू पेज अपलोड हो गए।`
          : `Uploaded ${urls.length} sample preview page(s).`
      );
    } catch (err) {
      flash(err instanceof Error ? err.message : "Preview upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const resetEbookForm = () => {
    setEditingEbookId(null);
    setEbKind("ebook");
    setEbTag("");
    setEbTitleHi("");
    setEbTitleEn("");
    setEbSub("");
    setEbPages(80);
    setEbPaid(false);
    setEbPrice(49);
    setEbPdfUrl("");
    setEbFilePublicId("");
    setEbFileDeliveryType("upload");
    setEbCoverUrl("");
    setEbCoverPublicId("");
    setEbPreviewImages([]);
  };

  const handleCreateEbook = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/ebooks", {
      method: editingEbookId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editingEbookId ? { id: editingEbookId } : {}),
        kind: ebKind,
        subjectTag: ebTag,
        titleHi: ebTitleHi,
        titleEn: ebTitleEn,
        subtitle: ebSub,
        pages: ebPages,
        isPaid: ebPaid,
        priceInr: ebPaid ? ebPrice : 0,
        pdfUrl: ebPdfUrl,
        ...(ebFilePublicId ? { filePublicId: ebFilePublicId } : {}),
        fileResourceType: "raw",
        fileDeliveryType: ebFileDeliveryType,
        coverImageUrl: ebCoverUrl,
        ...(ebCoverPublicId ? { coverPublicId: ebCoverPublicId } : {}),
        previewImages: ebPreviewImages,
        published: true,
      }),
    });
    if (res.ok) {
      flash(editingEbookId ? "E-Book / PDF updated." : "E-Book / PDF saved.");
      resetEbookForm();
      loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      flash(err.error || "Failed to save E-Book.", true);
    }
  };

  const resetExamForm = () => {
    setEditingExamId(null);
    setExSlug("");
    setExName("");
    setExBody("");
    setExAlertType("Latest Job");
    setExStatus("Open");
    setExDate("");
    setExCat("MP Police");
    setExQuals(["12th Pass"]);
    setExStartDate("");
    setExLastDate("");
    setExFeeLastDate("");
    setExCorrectionDate("");
    setExExamDate("");
    setExAdmitDate("");
    setExResultDate("");
    setExFeeGen("");
    setExFeeSc("");
    setExPayMode("");
    setExTotalPosts("");
    setExAgeLimit("");
    setExEligibilityNote("");
    setExDocs("");
    setExApplyUrl("");
    setExNotifPdfUrl("");
    setExSyllabusUrl("");
    setExOfficialUrl("");
    setExAdmitUrl("");
    setExResultUrl("");
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const statusHiMap = {
      Open: "आवेदन शुरू",
      "Notification Soon": "जल्द सूचना",
      Upcoming: "आगामी",
      Closed: "बंद",
    };
    const docsArray = exDocs
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/exams", {
      method: editingExamId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editingExamId ? { id: editingExamId } : {}),
        slug: exSlug,
        examName: exName,
        conductingBody: exBody,
        alertType: exAlertType,
        status: exStatus,
        statusHi: statusHiMap[exStatus],
        expectedDate: exDate,
        categoryTag: exCat,
        qualifications: exQuals.length > 0 ? exQuals : ["12th Pass"],
        startDate: exStartDate,
        lastDateToApply: exLastDate,
        feeLastDate: exFeeLastDate,
        correctionDate: exCorrectionDate,
        examDate: exExamDate,
        admitCardDate: exAdmitDate,
        resultDate: exResultDate,
        feeGenObcEws: exFeeGen,
        feeScStFemale: exFeeSc,
        paymentMode: exPayMode,
        totalPosts: exTotalPosts,
        ageLimit: exAgeLimit,
        eligibilityNote: exEligibilityNote,
        documentsRequired: docsArray,
        applyOnlineUrl: exApplyUrl,
        notificationPdfUrl: exNotifPdfUrl,
        syllabusPdfUrl: exSyllabusUrl,
        officialWebsiteUrl: exOfficialUrl,
        admitCardUrl: exAdmitUrl,
        resultUrl: exResultUrl,
      }),
    });
    if (res.ok) {
      flash(editingExamId ? "Job alert / exam updated." : "Exam added to calendar.");
      resetExamForm();
      loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      flash(err.error || "Failed to save exam.", true);
    }
  };

  const resetVideoForm = () => {
    setEditingVideoId(null);
    setVidId("");
    setVidUrl("");
    setVidTitleHi("");
    setVidTitleEn("");
    setVidTag("YouTube Class");
    setVidDur("18:00");
    setVidDesc("");
  };

  const resetPassageForm = () => {
    setEditingPassageId(null);
    setPasCat("SSC CGL/CHSL");
    setPasLang("en");
    setPasTitle("");
    setPasText("");
    setPasFree(false);
  };

  const resetCouponForm = () => {
    setEditingCouponCode(null);
    setCouponCode("");
    setCouponType("percent");
    setCouponPct(20);
    setCouponFlat(0);
    setCouponScope("all");
    setCouponActive(true);
    setCouponReq(false);
  };

  const resetQuizForm = () => {
    setEditingQuizId(null);
    setQzTag("Current Affairs");
    setQzDate("");
    setQzHi("");
    setQzEn("");
    setQzOpt0Hi("");
    setQzOpt0En("");
    setQzOpt1Hi("");
    setQzOpt1En("");
    setQzOpt2Hi("");
    setQzOpt2En("");
    setQzOpt3Hi("");
    setQzOpt3En("");
    setQzCorrect(0);
    setQzExpHi("");
    setQzExpEn("");
    setQzActive(true);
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
        bottomDisclaimerEnabled: disclaimerEnabled,
        bottomDisclaimerEn: disclaimerEn,
        bottomDisclaimerHi: disclaimerHi,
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

  const handleCloseGuide = () => {
    setGuideManualOpen(false);
    try {
      localStorage.setItem(ADMIN_TOUR_STORAGE_KEY, "1");
      window.dispatchEvent(new Event("ics-admin-tour-change"));
    } catch {
      // Ignore storage errors
    }
  };

  const navGroups: {
    group: string;
    items: {
      id: AdminTab;
      label: string;
      subtitle: string;
      icon: React.ElementType;
    }[];
  }[] = [
    {
      group: t.groups.main,
      items: [
        {
          id: "overview",
          label: t.tabs.overview,
          subtitle: "Platform health, content snapshot & quick actions",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      group: t.groups.cms,
      items: [
        {
          id: "articles",
          label: t.tabs.articles,
          subtitle: "Publish and edit bilingual daily current affairs",
          icon: Newspaper,
        },
        {
          id: "community",
          label: t.tabs.community,
          subtitle: "Manage Inspiration, Akashvani & Exam Alert bulletins",
          icon: Radio,
        },
        {
          id: "ebooks",
          label: t.tabs.ebooks,
          subtitle: "Upload PDFs, cover thumbnails & manage pricing",
          icon: BookOpen,
        },
        {
          id: "videos",
          label: t.tabs.videos,
          subtitle: "Manage YouTube video classes & revision playlists",
          icon: PlayCircle,
        },
        {
          id: "exams",
          label: t.tabs.exams,
          subtitle: "SarkariResult-style job alerts, dates, fees & links",
          icon: CalendarDays,
        },
        {
          id: "quiz",
          label: t.tabs.quiz,
          subtitle: "Bilingual Hindi & English MCQ bank",
          icon: HelpCircle,
        },
        {
          id: "test-series",
          label: t.tabs["test-series"],
          subtitle: "Exam-wise Free & Pro mock test series",
          icon: ClipboardList,
        },
      ],
    },
    {
      group: t.groups.commerce,
      items: [
        {
          id: "typing",
          label: t.tabs.typing,
          subtitle: "Typing Pro plans, passages & universal discount coupons",
          icon: Keyboard,
        },
        {
          id: "orders",
          label: t.tabs.orders,
          subtitle: "Approve/reject manual UPI IDs & track E-Book orders",
          icon: CreditCard,
        },
        {
          id: "users",
          label: t.tabs.users,
          subtitle: "Manage registered students, Typing Pro passes & subscribers",
          icon: Users,
        },
      ],
    },
    {
      group: t.groups.system,
      items: [
        {
          id: "settings",
          label: t.tabs.settings,
          subtitle: "Social links, UPI details, marquee tickers & section visibility",
          icon: Settings,
        },
      ],
    },
  ];

  const activeNavMeta =
    navGroups.flatMap((g) => g.items).find((i) => i.id === tab) ??
    navGroups[0].items[0];

  const freeEbooksCount = (data?.ebooks || []).filter((e) => !e.isPaid).length;
  const paidEbooksCount = (data?.ebooks || []).filter((e) => e.isPaid).length;
  const openExamsCount = (data?.exams || []).filter(
    (e) => e.status === "Open"
  ).length;
  const activeCouponsCount = coupons.filter((c) => c.isActive).length;
  const activeQuizCount = quizzes.filter((q) => q.active).length;

  const recentItems = [
    ...(data?.articles.slice(0, 2).map((a) => ({
      id: `art-${a.id}`,
      type: "Article",
      title: a.headlineEn || a.headlineHi,
      meta: `${a.category} · ${a.dateLabelEn}`,
      targetTab: "articles" as AdminTab,
    })) || []),
    ...(data?.ebooks.slice(0, 2).map((b) => ({
      id: `eb-${b.id}`,
      type: b.isPaid ? `Paid ₹${b.priceInr}` : "Free PDF",
      title: b.titleEn,
      meta: `${b.subjectTag} · ${b.pages} pages`,
      targetTab: "ebooks" as AdminTab,
    })) || []),
    ...(data?.exams.slice(0, 2).map((ex) => ({
      id: `ex-${ex.id}`,
      type: ex.alertType || "Job Alert",
      title: ex.examName,
      meta: `${ex.status} · ${ex.expectedDate}`,
      targetTab: "exams" as AdminTab,
    })) || []),
  ].slice(0, 5);

  const renderSidebarNav = (onSelect?: () => void) => (
    <div className="flex flex-col h-full bg-[var(--surface)]">
      <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border)] shrink-0">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <span className="rounded-sm bg-[var(--primary)] px-1.5 py-0.5 text-[11px] font-bold text-white tracking-tight shrink-0">
            ICS
          </span>
          <span className="text-[13px] font-semibold truncate text-[var(--ink)]">
            Inspire Current Study
          </span>
        </Link>
        {onSelect && (
          <button
            type="button"
            onClick={onSelect}
            aria-label="Close sidebar"
            className="lg:hidden p-1 rounded-sm text-[var(--muted)] hover:bg-[var(--surface-soft)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav
        aria-label="Admin CMS navigation"
        className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4"
      >
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-0.5">
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              {group.group}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-tour={`sidebar-${item.id}`}
                    onClick={() => {
                      setTab(item.id);
                      setListSearch("");
                      setSpotlightOpen(false);
                      onSelect?.();
                    }}
                    className={`w-full flex items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-[13px] transition-colors text-left ${
                      active
                        ? "border-l-2 border-[var(--primary)] bg-[var(--surface-soft)] text-[var(--ink)] font-semibold"
                        : "border-l-2 border-transparent text-[var(--muted)] font-medium hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 stroke-[1.75] ${
                        active ? "text-[var(--primary)]" : "text-[var(--muted)]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="space-y-0.5">
          <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            {t.groups.security}
          </p>
          <Link
            href="/q8v-k2m9-z4x7/security"
            onClick={() => onSelect?.()}
            className="w-full flex items-center gap-2.5 rounded-sm border-l-2 border-transparent px-2.5 py-1.5 text-[13px] font-medium text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)] transition-colors"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 stroke-[1.75] text-[var(--muted)]" />
            <span className="truncate">{t.securityLink}</span>
          </Link>
        </div>
      </nav>

      <div className="p-3 border-t border-[var(--border)] shrink-0 space-y-2">
        <Link
          href="/"
          className="w-full inline-flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--sky)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] transition-colors"
        >
          <span>{t.viewSite}</span>
          <ExternalLink className="h-3.5 w-3.5 text-[var(--muted)]" />
        </Link>
        <button
          type="button"
          onClick={async () => {
            await fetch("/api/admin/auth/logout", { method: "POST" });
            router.refresh();
          }}
          className="w-full inline-flex items-center justify-between rounded-md border border-[var(--danger)]/30 bg-[var(--danger-bg)] px-3 py-1.5 text-[12px] font-medium text-[var(--danger)] transition-colors"
        >
          <span>{t.logout}</span>
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex">
      {/* Desktop Fixed Left Sidebar (228px) */}
      <aside className="hidden lg:flex lg:w-[228px] lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-[var(--surface)] border-r border-[var(--border)] z-30">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Sidebar Drawer (< lg) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/45"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-[248px] max-w-[85vw] bg-[var(--surface)] border-r border-[var(--border)] z-10">
            {renderSidebarNav(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[228px] flex flex-col min-w-0">
        {/* Minimal Top Header */}
        <header className="sticky top-0 z-20 bg-[var(--surface)] border-b border-[var(--border)] px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--ink)] truncate">
              {activeNavMeta.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between Hindi and English"
              className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-2.5 py-1 text-xs font-extrabold tracking-tight hover:border-[var(--sky)] transition-colors"
            >
              <span className={lang === "hi" ? "text-[var(--primary)]" : "text-[var(--muted)]"}>
                हिं
              </span>
              <span className="mx-1 text-[var(--border)]">|</span>
              <span className={lang === "en" ? "text-[var(--primary)]" : "text-[var(--muted)]"}>
                EN
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3 py-1 text-xs font-extrabold text-white transition-colors"
            >
              <span>{lang === "hi" ? "टूर शुरू करें" : "Start Tour"}</span>
            </button>

            <button
              type="button"
              onClick={() => setGuideManualOpen(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--sky)] px-2.5 py-1 text-xs font-bold text-[var(--ink)] transition-colors"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span className="hidden sm:inline">
                {lang === "hi" ? "पूरा गाइड" : "Full Guide"}
              </span>
            </button>

            {tab === "overview" && (
              <div
                data-tour="overview-quick-actions"
                className="hidden md:flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => setTab("articles")}
                  className="rounded-md bg-[var(--primary)] hover:bg-[var(--primary-hover)] px-3 py-1.5 text-xs font-medium text-white transition-colors"
                >
                  {t.quickActions.newArticle}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("exams")}
                  className="hidden lg:inline-flex rounded-md border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--sky)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors"
                >
                  {t.quickActions.jobAlert}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("ebooks")}
                  className="hidden lg:inline-flex rounded-md border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--sky)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors"
                >
                  {t.quickActions.uploadPdf}
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-[1360px] px-4 sm:px-6 py-5">
          {!loading && data && (
            <AdminTabGuideCard
              tab={tab}
              lang={lang}
              onStartTour={() => setSpotlightOpen(true)}
              onOpenFullGuide={() => setGuideManualOpen(true)}
            />
          )}
          {statusMsg && (
            <div className="mb-4 rounded-md border border-[var(--success)]/30 bg-[var(--success-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--success)]">
              {statusMsg}
            </div>
          )}
          {errMsg && (
            <div className="mb-4 rounded-md border border-[var(--danger)]/30 bg-[var(--danger-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--danger)]">
              {errMsg}
            </div>
          )}

          {tab !== "overview" && tab !== "settings" && !loading && data && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
              <Search className="h-4 w-4 text-[var(--muted)] shrink-0" />
              <input
                type="search"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder={t.common.searchPlaceholder(activeNavMeta.label)}
                aria-label={t.common.searchPlaceholder(activeNavMeta.label)}
                className="w-full bg-transparent text-xs font-medium text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              {listSearch && (
                <button
                  type="button"
                  onClick={() => setListSearch("")}
                  className="text-[11px] font-bold text-[var(--primary)] hover:underline shrink-0"
                >
                  {t.common.clear}
                </button>
              )}
            </div>
          )}

          {loading || !data ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-20 rounded-xl border border-[var(--border)] bg-[var(--surface)] animate-pulse"
                  />
                ))}
              </div>
              <div className="h-64 rounded-xl border border-[var(--border)] bg-[var(--surface)] animate-pulse flex items-center justify-center text-xs font-semibold text-[var(--muted)] gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
                <span>{t.common.loading}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {tab === "overview" && (
                <div className="space-y-5">
                  {/* Unified 8-Metric KPI Grid */}
                  <div
                    data-tour="overview-kpis"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                  >
                    {[
                      {
                        label: t.kpis.totalUsers,
                        val: data.stats.users,
                        target: "users" as AdminTab,
                      },
                      {
                        label: t.kpis.paidOrders,
                        val: data.stats.paidOrders,
                        target: "orders" as AdminTab,
                      },
                      {
                        label: t.kpis.revenue,
                        val: `₹${(data.stats.revenueInr ?? 0).toLocaleString("en-IN")}`,
                        target: "orders" as AdminTab,
                      },
                      {
                        label: t.kpis.activePro,
                        val: data.stats.activeTypingPro ?? 0,
                        target: "users" as AdminTab,
                      },
                      {
                        label: t.kpis.ebooks,
                        val: data.stats.ebooks,
                        target: "ebooks" as AdminTab,
                      },
                      {
                        label: t.kpis.passages,
                        val: data.stats.typingPassages ?? typingPassages.length,
                        target: "typing" as AdminTab,
                      },
                      {
                        label: t.kpis.articles,
                        val: data.stats.articles,
                        target: "articles" as AdminTab,
                      },
                      {
                        label: t.kpis.testSeries,
                        val: data.stats.testSeries ?? testSeriesList.length,
                        target: "test-series" as AdminTab,
                      },
                    ].map((stat) => (
                      <button
                        key={stat.label}
                        type="button"
                        onClick={() => setTab(stat.target)}
                        className="text-left rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 hover:border-[var(--sky)] transition-colors"
                      >
                        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
                          {stat.label}
                        </p>
                        <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--ink)]">
                          {stat.val}
                        </p>
                      </button>
                    ))}
                  </div>

                  {/* Main Body: 60 / 40 Asymmetric Split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left (60%): Recent Content & Activity Table */}
                    <div
                      data-tour="overview-recent-table"
                      className="lg:col-span-7 border border-[var(--border)] bg-[var(--surface)] rounded-md overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
                        <h2 className="text-[13px] font-semibold text-[var(--ink)]">
                          {t.common.recentActivity}
                        </h2>
                        <span className="text-[11px] font-medium text-[var(--muted)] tabular-nums">
                          {recentItems.length} {t.common.rows}
                        </span>
                      </div>
                      {recentItems.length === 0 ? (
                        <div className="p-8 text-center text-xs text-[var(--muted)]">
                          {t.common.noItems}
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="border-b border-[var(--border)] bg-[var(--surface-soft)] text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
                                <th className="px-4 py-2">Type</th>
                                <th className="px-4 py-2">Title</th>
                                <th className="px-4 py-2 hidden sm:table-cell">Meta</th>
                                <th className="px-4 py-2 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {recentItems.map((item) => (
                                <tr
                                  key={item.id}
                                  className="border-b border-[#F1F5F9] last:border-b-0 hover:bg-[#F8FAFC] transition-colors"
                                >
                                  <td className="px-4 py-2.5 whitespace-nowrap">
                                    <span className="font-mono text-[11px] text-[#475569] bg-[#F1F5F9] px-1.5 py-0.5 rounded-sm">
                                      {item.type}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 font-medium text-[#0F172A] max-w-[260px] truncate">
                                    {item.title}
                                  </td>
                                  <td className="px-4 py-2.5 text-[#64748B] hidden sm:table-cell whitespace-nowrap">
                                    {item.meta}
                                  </td>
                                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => setTab(item.targetTab)}
                                      className="font-medium text-[#0284C7] hover:underline"
                                    >
                                      Open →
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Right (40%): Inventory Breakdown List */}
                    <div className="lg:col-span-5 border border-[#E2E8F0] bg-white rounded-md overflow-hidden">
                      <div className="px-4 py-3 border-b border-[#E2E8F0]">
                        <h2 className="text-[13px] font-semibold text-[#0F172A]">
                          Inventory Breakdown
                        </h2>
                      </div>
                      <div className="divide-y divide-[#F1F5F9] text-xs">
                        <div className="px-4 py-2.5 flex items-center justify-between">
                          <span className="text-[#475569]">Free / Paid PDFs</span>
                          <span className="font-semibold tabular-nums text-[#0F172A]">
                            {freeEbooksCount} / {paidEbooksCount}
                          </span>
                        </div>
                        <div className="px-4 py-2.5 flex items-center justify-between">
                          <span className="text-[#475569]">Open / Total Job Alerts</span>
                          <span className="font-semibold tabular-nums text-[#0F172A]">
                            {openExamsCount} / {data.exams.length}
                          </span>
                        </div>
                        <div className="px-4 py-2.5 flex items-center justify-between">
                          <span className="text-[#475569]">Videos Published</span>
                          <span className="font-semibold tabular-nums text-[#0F172A]">
                            {data.videos?.length ?? 0}
                          </span>
                        </div>
                        <div className="px-4 py-2.5 flex items-center justify-between">
                          <span className="text-[#475569]">Active Coupons</span>
                          <span className="font-semibold tabular-nums text-[#0F172A]">
                            {activeCouponsCount} / {coupons.length}
                          </span>
                        </div>
                        <div className="px-4 py-2.5 flex items-center justify-between">
                          <span className="text-[#475569]">Quiz MCQs</span>
                          <span className="font-semibold tabular-nums text-[#0F172A]">
                            {activeQuizCount} / {quizzes.length}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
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
                  <div data-tour="articles-category" className="grid grid-cols-2 gap-3">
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
                  <div data-tour="articles-headlines" className="space-y-3">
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
                  </div>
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
                    data-tour="articles-publish"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {editingArticleId ? "Save Changes" : "Publish Article"}
                  </button>
                </form>

                <div
                  data-tour="articles-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Existing Articles ({data.articles.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[30rem] overflow-y-auto">
                    {data.articles
                      .filter((a) =>
                        matchesSearch(
                          a.headlineHi,
                          a.headlineEn,
                          a.category,
                          a.dateLabelEn,
                          a.source
                        )
                      )
                      .map((a) => (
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
                            onClick={() =>
                              requestDelete(
                                a.headlineEn || a.headlineHi,
                                `/api/admin/articles?id=${a.id}`
                              )
                            }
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
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingPostId
                        ? "Edit Community Post"
                        : "Create Community Post"}
                    </h2>
                    {editingPostId && (
                      <button
                        type="button"
                        onClick={resetPostForm}
                        className="text-xs font-bold text-[var(--muted)] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div data-tour="community-captions" className="space-y-3">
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
                  </div>
                  <div data-tour="community-category" className="flex flex-wrap items-center gap-3">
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-[var(--success)]">
                        {postImages.length} photo(s) attached
                      </span>
                      {postImages.map((img, i) => (
                        <button
                          key={`${img}-${i}`}
                          type="button"
                          onClick={() =>
                            setPostImages((prev) =>
                              prev.filter((_, idx) => idx !== i)
                            )
                          }
                          className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] font-bold text-[var(--danger)] hover:bg-[var(--danger-bg)]"
                        >
                          Remove #{i + 1}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="submit"
                    data-tour="community-publish"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {editingPostId ? "Update Community Post" : "Save Community Post"}
                  </button>
                </form>

                <div
                  data-tour="community-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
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
                      .filter(
                        (p) =>
                          p.status === postTab &&
                          matchesSearch(p.captionHi, p.captionEn, p.category)
                      )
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
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPostId(p.id);
                                setPostCat(p.category || "Current Affairs");
                                setPostCapHi(p.captionHi || "");
                                setPostCapEn(p.captionEn || "");
                                setPostStatus(p.status);
                                setPostImages(p.images || []);
                              }}
                              className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(
                                  p.captionEn || p.captionHi || "Community Post",
                                  `/api/admin/community?id=${p.id}`,
                                  () => {
                                    if (editingPostId === p.id) resetPostForm();
                                  }
                                )
                              }
                              className="p-1.5 text-[var(--danger)]"
                              aria-label="Delete post"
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

            {tab === "ebooks" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={handleCreateEbook}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingEbookId
                        ? "Edit E-Book / Monthly PDF"
                        : "Add E-Book / Monthly PDF"}
                    </h2>
                    {editingEbookId && (
                      <button
                        type="button"
                        onClick={resetEbookForm}
                        className="text-xs font-bold text-[var(--muted)] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div data-tour="articles-category" className="grid grid-cols-2 gap-3">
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
                  <div data-tour="ebooks-meta" className="grid grid-cols-3 gap-3 items-center">
                    <input
                      type="number"
                      min={1}
                      value={ebPages}
                      onChange={(e) => setEbPages(Number(e.target.value))}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      placeholder="Pages"
                    />
                    <label
                      data-tour="ebooks-paid-toggle"
                      className="inline-flex items-center gap-2 text-xs font-bold"
                    >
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
                  <div data-tour="ebooks-upload" className="flex items-center gap-2">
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
                  <div className="flex items-center gap-2">
                    <input
                      placeholder="Cover Thumbnail URL (optional, Cloudinary)"
                      value={ebCoverUrl}
                      onChange={(e) => setEbCoverUrl(e.target.value)}
                      className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-xs font-bold cursor-pointer shrink-0">
                      <Upload className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>{uploading ? "..." : "Upload Cover"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleUploadEbookCover}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div
                    data-tour="ebooks-preview"
                    className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--ink)]">
                        {lang === "hi"
                          ? "सैंपल प्रीव्यू (1–2 पेज इमेज, केवल Paid PDF के लिए)"
                          : "Sample Preview (1–2 Page Images for Paid PDF)"}
                      </span>
                      <label className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-bold cursor-pointer text-[var(--primary)]">
                        <Upload className="h-3 w-3" />
                        <span>
                          {uploading
                            ? "..."
                            : lang === "hi"
                              ? "प्रीव्यू पेज अपलोड करें"
                              : "Upload Preview (1–2 Pages)"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          onChange={handleUploadEbookPreview}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    {ebPreviewImages.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {ebPreviewImages.map((imgUrl, idx) => (
                          <div
                            key={`${imgUrl}-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-bold"
                          >
                            <span>
                              {lang === "hi"
                                ? `पेज ${idx + 1}`
                                : `Sample Page ${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setEbPreviewImages((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="text-[var(--danger)] hover:underline"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="submit"
                    data-tour="ebooks-publish"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {editingEbookId ? "Update E-Book / PDF" : "Save E-Book / PDF"}
                  </button>
                </form>

                <div
                  data-tour="ebooks-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    E-Books &amp; Monthly PDFs ({data.ebooks.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
                    {data.ebooks
                      .filter((b) =>
                        matchesSearch(b.titleEn, b.titleHi, b.subjectTag, b.kind)
                      )
                      .map((b) => (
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
                            onClick={() => {
                              setEditingEbookId(b.id);
                              setEbKind(b.kind);
                              setEbTag(b.subjectTag || "");
                              setEbTitleHi(b.titleHi || "");
                              setEbTitleEn(b.titleEn || "");
                              setEbSub(b.subtitle || "");
                              setEbPages(b.pages || 60);
                              setEbPaid(b.isPaid);
                              setEbPrice(b.priceInr || 49);
                              setEbPdfUrl(b.pdfUrl || "");
                              setEbCoverUrl(b.coverImageUrl || "");
                              setEbPreviewImages(b.previewImages || []);
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(
                                b.titleEn || b.titleHi || "E-Book",
                                `/api/admin/ebooks?id=${b.id}`,
                                () => {
                                  if (editingEbookId === b.id) resetEbookForm();
                                }
                              )
                            }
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
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4 sky-shadow"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingExamId
                        ? "Edit Job Alert / Exam"
                        : "Add Job Alert / Exam"}
                    </h2>
                    {editingExamId && (
                      <button
                        type="button"
                        onClick={resetExamForm}
                        className="text-xs font-bold text-[var(--muted)] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  {/* Basic Info */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                      Basic Information
                    </p>
                    <input
                      data-tour="exams-name"
                      required
                      placeholder="Job / Exam Title (e.g. MP Police Constable Recruitment 2026)"
                      value={exName}
                      onChange={(e) => setExName(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        placeholder="Slug (e.g. mp-police-constable-2026)"
                        value={exSlug}
                        onChange={(e) => setExSlug(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                      <input
                        required
                        placeholder="Conducting Body (e.g. MPESB)"
                        value={exBody}
                        onChange={(e) => setExBody(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <input
                        required
                        placeholder="Category (MP Police...)"
                        value={exCat}
                        onChange={(e) => setExCat(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                      <select
                        value={exAlertType}
                        onChange={(e) =>
                          setExAlertType(e.target.value as ExamAlertType)
                        }
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                      >
                        <option value="Latest Job">Latest Job</option>
                        <option value="Admit Card">Admit Card</option>
                        <option value="Result">Result</option>
                        <option value="Answer Key">Answer Key</option>
                        <option value="Syllabus">Syllabus</option>
                      </select>
                      <select
                        data-tour="exams-status"
                        value={exStatus}
                        onChange={(e) =>
                          setExStatus(
                            e.target.value as
                              | "Open"
                              | "Notification Soon"
                              | "Upcoming"
                              | "Closed"
                          )
                        }
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                      >
                        <option value="Open">Open</option>
                        <option value="Notification Soon">
                          Notification Soon
                        </option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Closed">Closed</option>
                      </select>
                      <input
                        required
                        placeholder="Expected Date"
                        value={exDate}
                        onChange={(e) => setExDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  {/* Important Dates */}
                  <div className="space-y-2 border-t border-[var(--border)] pt-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                      Important Dates
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <input
                        placeholder="Start Date (e.g. 01 Jan 2027)"
                        value={exStartDate}
                        onChange={(e) => setExStartDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Last Date to Apply"
                        value={exLastDate}
                        onChange={(e) => setExLastDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Fee Last Date"
                        value={exFeeLastDate}
                        onChange={(e) => setExFeeLastDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Correction Date"
                        value={exCorrectionDate}
                        onChange={(e) => setExCorrectionDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Exam Date"
                        value={exExamDate}
                        onChange={(e) => setExExamDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Admit Card Date"
                        value={exAdmitDate}
                        onChange={(e) => setExAdmitDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Result Date"
                        value={exResultDate}
                        onChange={(e) => setExResultDate(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  {/* Fee & Vacancy */}
                  <div className="space-y-2 border-t border-[var(--border)] pt-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                      Fee, Vacancy &amp; Eligibility
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <input
                        placeholder="Gen/OBC/EWS Fee (e.g. ₹500)"
                        value={exFeeGen}
                        onChange={(e) => setExFeeGen(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="SC/ST/Female Fee (e.g. ₹250)"
                        value={exFeeSc}
                        onChange={(e) => setExFeeSc(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Payment Mode (Online/UPI/Card)"
                        value={exPayMode}
                        onChange={(e) => setExPayMode(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Total Posts (e.g. 7,500)"
                        value={exTotalPosts}
                        onChange={(e) => setExTotalPosts(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Age Limit (e.g. 18–33 Years)"
                        value={exAgeLimit}
                        onChange={(e) => setExAgeLimit(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs col-span-2"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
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
                    <textarea
                      rows={2}
                      placeholder="Detailed Eligibility Note (optional)"
                      value={exEligibilityNote}
                      onChange={(e) => setExEligibilityNote(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                    />
                  </div>

                  {/* Extras & Links */}
                  <div className="space-y-2 border-t border-[var(--border)] pt-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                      Documents &amp; Important Links
                    </p>
                    <input
                      placeholder="Documents Required (comma separated: Photo, Sign, 10th Marksheet...)"
                      value={exDocs}
                      onChange={(e) => setExDocs(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        placeholder="Apply Online URL"
                        value={exApplyUrl}
                        onChange={(e) => setExApplyUrl(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Notification PDF URL"
                        value={exNotifPdfUrl}
                        onChange={(e) => setExNotifPdfUrl(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Syllabus PDF URL"
                        value={exSyllabusUrl}
                        onChange={(e) => setExSyllabusUrl(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Official Website URL"
                        value={exOfficialUrl}
                        onChange={(e) => setExOfficialUrl(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Admit Card URL"
                        value={exAdmitUrl}
                        onChange={(e) => setExAdmitUrl(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                      <input
                        placeholder="Result URL"
                        value={exResultUrl}
                        onChange={(e) => setExResultUrl(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    data-tour="exams-save"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {editingExamId ? "Update Job Alert" : "Save Job Alert"}
                  </button>
                </form>

                <div
                  data-tour="exams-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Job Alerts &amp; Exam Calendar ({data.exams.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[38rem] overflow-y-auto">
                    {data.exams
                      .filter((ex) =>
                        matchesSearch(
                          ex.examName,
                          ex.conductingBody,
                          ex.categoryTag,
                          ex.status
                        )
                      )
                      .map((ex) => (
                      <div
                        key={ex.id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">
                            {ex.examName}
                          </p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {ex.alertType || "Latest Job"} · {ex.status} ·{" "}
                            {ex.expectedDate}
                            {ex.totalPosts ? ` · ${ex.totalPosts} Posts` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExamId(ex.id);
                              setExSlug(ex.slug || "");
                              setExName(ex.examName || "");
                              setExBody(ex.conductingBody || "");
                              setExAlertType(ex.alertType || "Latest Job");
                              setExStatus(
                                (ex.status as
                                  | "Open"
                                  | "Notification Soon"
                                  | "Upcoming"
                                  | "Closed") || "Open"
                              );
                              setExDate(ex.expectedDate || "");
                              setExCat(ex.categoryTag || "MP Police");
                              setExQuals(ex.qualifications || ["12th Pass"]);
                              setExStartDate(ex.startDate || "");
                              setExLastDate(ex.lastDateToApply || "");
                              setExFeeLastDate(ex.feeLastDate || "");
                              setExCorrectionDate(ex.correctionDate || "");
                              setExExamDate(ex.examDate || "");
                              setExAdmitDate(ex.admitCardDate || "");
                              setExResultDate(ex.resultDate || "");
                              setExFeeGen(ex.feeGenObcEws || "");
                              setExFeeSc(ex.feeScStFemale || "");
                              setExPayMode(ex.paymentMode || "");
                              setExTotalPosts(ex.totalPosts || "");
                              setExAgeLimit(ex.ageLimit || "");
                              setExEligibilityNote(ex.eligibilityNote || "");
                              setExDocs((ex.documentsRequired || []).join(", "));
                              setExApplyUrl(ex.applyOnlineUrl || "");
                              setExNotifPdfUrl(ex.notificationPdfUrl || "");
                              setExSyllabusUrl(ex.syllabusPdfUrl || "");
                              setExOfficialUrl(ex.officialWebsiteUrl || "");
                              setExAdmitUrl(ex.admitCardUrl || "");
                              setExResultUrl(ex.resultUrl || "");
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(
                                ex.examName,
                                `/api/admin/exams?id=${ex.id}`,
                                () => {
                                  if (editingExamId === ex.id) resetExamForm();
                                }
                              )
                            }
                            className="p-1.5 text-[var(--danger)]"
                            aria-label="Delete exam"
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

            {tab === "videos" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  data-tour="videos-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch("/api/admin/videos", {
                      method: editingVideoId ? "PATCH" : "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        ...(editingVideoId ? { id: editingVideoId } : {}),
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
                      flash(
                        editingVideoId
                          ? "Video class updated."
                          : "Video class added."
                      );
                      resetVideoForm();
                      loadData();
                    } else {
                      flash("Failed to save video.", true);
                    }
                  }}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingVideoId
                        ? "Edit YouTube Video Class"
                        : "Add YouTube Video Class"}
                    </h2>
                    {editingVideoId && (
                      <button
                        type="button"
                        onClick={resetVideoForm}
                        className="text-xs font-bold text-[var(--muted)] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div data-tour="articles-category" className="grid grid-cols-2 gap-3">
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
                  <div data-tour="articles-category" className="grid grid-cols-2 gap-3">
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
                    {editingVideoId ? "Update Video Class" : "Publish Video Class"}
                  </button>
                </form>

                <div
                  data-tour="videos-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Video Classes ({data.videos?.length ?? 0})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
                    {(data.videos || [])
                      .filter((v) =>
                        matchesSearch(v.titleEn, v.titleHi, v.tag, v.youtubeId)
                      )
                      .map((v) => (
                      <div
                        key={v.id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{v.titleEn}</p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {v.tag} · {v.duration} · {v.youtubeId}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingVideoId(v.id);
                              setVidId(v.youtubeId || "");
                              setVidUrl(
                                v.youtubeUrl ||
                                  `https://youtu.be/${v.youtubeId}`
                              );
                              setVidTitleHi(v.titleHi || v.titleEn || "");
                              setVidTitleEn(v.titleEn || "");
                              setVidTag(v.tag || "YouTube Class");
                              setVidDur(v.duration || "18:00");
                              setVidDesc(
                                v.descriptionEn || v.descriptionHi || ""
                              );
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(
                                v.titleEn || v.youtubeId,
                                `/api/admin/videos?id=${v.id}`,
                                () => {
                                  if (editingVideoId === v.id) resetVideoForm();
                                }
                              )
                            }
                            className="p-1.5 text-[var(--danger)]"
                            aria-label="Delete video"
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

                  {/* Universal Coupon Manager (List + Form) */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4 sky-shadow">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const endOfDay = new Date();
                        endOfDay.setDate(endOfDay.getDate() + 30);
                        endOfDay.setHours(23, 59, 59, 999);
                        const res = await fetch("/api/admin/typing", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            code: couponCode,
                            discountType: couponType,
                            discountPercent:
                              couponType === "percent" ? couponPct : 0,
                            flatOffInr: couponType === "flat" ? couponFlat : 0,
                            scope: couponScope,
                            selectedItemIds: [],
                            validUntil: endOfDay.toISOString(),
                            isActive: couponActive,
                            requireCouponBeforeCheckout: couponReq,
                          }),
                        });
                        if (res.ok) {
                          flash(
                            editingCouponCode
                              ? `Coupon ${couponCode} updated.`
                              : `Coupon ${couponCode} saved.`
                          );
                          resetCouponForm();
                          loadData();
                        } else {
                          flash("Failed to save coupon.", true);
                        }
                      }}
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-extrabold">
                          {editingCouponCode
                            ? `Edit Coupon (${editingCouponCode})`
                            : "Universal Coupon Manager"}
                        </h2>
                        {editingCouponCode && (
                          <button
                            type="button"
                            onClick={resetCouponForm}
                            className="text-xs font-bold text-[var(--muted)] hover:underline"
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>
                      <div data-tour="typing-coupons-section" className="grid grid-cols-2 gap-3">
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
                            placeholder="e.g. ICS2026"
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
                      <div data-tour="articles-category" className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold mb-1">
                            Discount Type
                          </label>
                          <select
                            value={couponType}
                            onChange={(e) =>
                              setCouponType(
                                e.target.value as "percent" | "flat"
                              )
                            }
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                          >
                            <option value="percent">Percentage (%)</option>
                            <option value="flat">Flat INR (₹)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">
                            {couponType === "percent"
                              ? "Discount %"
                              : "Flat ₹ Off"}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={couponType === "percent" ? 90 : 10000}
                            value={
                              couponType === "percent" ? couponPct : couponFlat
                            }
                            onChange={(e) =>
                              couponType === "percent"
                                ? setCouponPct(Number(e.target.value))
                                : setCouponFlat(Number(e.target.value))
                            }
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-4">
                        <label className="flex items-center gap-2 text-xs font-bold">
                          <input
                            type="checkbox"
                            checked={couponActive}
                            onChange={(e) => setCouponActive(e.target.checked)}
                          />
                          Active
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold">
                          <input
                            type="checkbox"
                            checked={couponReq}
                            onChange={(e) => setCouponReq(e.target.checked)}
                          />
                          Require &ldquo;Apply Coupon First&rdquo;
                        </label>
                      </div>
                      <button
                        type="submit"
                        className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                      >
                        {editingCouponCode ? "Update Coupon" : "Save Coupon"}
                      </button>
                    </form>

                    <div className="border-t border-[var(--border)] pt-3 space-y-2">
                      <p className="text-xs font-extrabold">
                        All Coupons ({coupons.length})
                      </p>
                      <div className="divide-y divide-[var(--border)] max-h-48 overflow-y-auto">
                        {coupons.map((c) => (
                          <div
                            key={c.id}
                            className="py-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold">
                                {c.code}{" "}
                                <span className="text-[var(--primary)]">
                                  {c.discountType === "flat"
                                    ? `₹${c.flatOffInr} OFF`
                                    : `${c.discountPercent}% OFF`}
                                </span>
                              </p>
                              <p className="text-[11px] text-[var(--muted)]">
                                Scope: {c.scope} ·{" "}
                                {c.isActive ? "Active" : "Disabled"}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/typing", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      couponId: c.id,
                                      isActive: !c.isActive,
                                    }),
                                  });
                                  flash("Coupon status toggled.");
                                  loadData();
                                }}
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  c.isActive
                                    ? "bg-[var(--success-bg)] text-[var(--success)]"
                                    : "border border-[var(--border)] text-[var(--muted)]"
                                }`}
                              >
                                {c.isActive ? "Active" : "Disabled"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCouponCode(c.code);
                                  setCouponCode(c.code);
                                  setCouponType(c.discountType || "percent");
                                  setCouponPct(c.discountPercent || 20);
                                  setCouponFlat(c.flatOffInr || 0);
                                  setCouponScope(c.scope || "all");
                                  setCouponActive(c.isActive);
                                  setCouponReq(c.requireCouponBeforeCheckout);
                                }}
                                className="px-2 py-0.5 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  requestDelete(
                                    `Coupon ${c.code}`,
                                    `/api/admin/typing?couponId=${c.id}`,
                                    () => {
                                      if (editingCouponCode === c.code)
                                        resetCouponForm();
                                    }
                                  )
                                }
                                className="p-1 text-[var(--danger)]"
                                aria-label="Delete coupon"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Typing Passages CRUD */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const res = await fetch("/api/admin/passages", {
                        method: editingPassageId ? "PATCH" : "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          ...(editingPassageId ? { id: editingPassageId } : {}),
                          category: pasCat,
                          language: pasLang,
                          title: pasTitle,
                          targetWpm: 35,
                          isFreeDemo: pasFree,
                          text: pasText,
                        }),
                      });
                      if (res.ok) {
                        flash(
                          editingPassageId
                            ? "Typing passage updated."
                            : "Typing passage added."
                        );
                        resetPassageForm();
                        loadData();
                      } else {
                        flash("Failed to save typing passage.", true);
                      }
                    }}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-extrabold">
                        {editingPassageId
                          ? "Edit Typing Passage"
                          : "Add Typing Passage"}
                      </h2>
                      {editingPassageId && (
                        <button
                          type="button"
                          onClick={resetPassageForm}
                          className="text-xs font-bold text-[var(--muted)] hover:underline"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <div data-tour="typing-passage-cat" className="grid grid-cols-2 gap-3">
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
                      rows={5}
                      placeholder="Paste full typing passage text (supports multi-paragraph Hindi/English copy-paste from Word .docx)..."
                      value={pasText}
                      onChange={(e) => setPasText(e.target.value)}
                      onBlur={() => {
                        if (pasText.trim()) {
                          setPasText((prev) => normalizeDocxText(prev));
                        }
                      }}
                      className="w-full font-hindi rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs leading-relaxed"
                    />
                    <p className="text-[11px] text-[var(--muted)]">
                      Supports direct copy-paste from Word (.docx) in Hindi &amp; English; smart quotes and extra formatting are cleaned automatically.
                    </p>
                    <label
                      data-tour="typing-passage-free"
                      className="flex items-center gap-2 text-xs font-bold"
                    >
                      <input
                        type="checkbox"
                        checked={pasFree}
                        onChange={(e) => setPasFree(e.target.checked)}
                      />
                      Free Demo Passage?
                    </label>
                    <button
                      type="submit"
                      data-tour="typing-passage-save"
                      className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                    >
                      {editingPassageId ? "Update Passage" : "Save Passage"}
                    </button>
                  </form>

                  <div
                    data-tour="typing-passage-list"
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                  >
                    <h2 className="text-base font-extrabold">
                      Typing Passages ({typingPassages.length})
                    </h2>
                    <div className="divide-y divide-[var(--border)] max-h-72 overflow-y-auto">
                      {typingPassages
                        .filter((pas) =>
                          matchesSearch(pas.title, pas.category, pas.language)
                        )
                        .map((pas) => (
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
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPassageId(pas.id);
                                setPasCat(pas.category as TypingExamCategory);
                                setPasLang((pas.language as "en" | "hi") || "en");
                                setPasTitle(pas.title || "");
                                setPasFree(Boolean(pas.isFreeDemo));
                                setPasText(pas.text || "");
                              }}
                              className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(
                                  pas.title,
                                  `/api/admin/passages?id=${pas.id}`,
                                  () => {
                                    if (editingPassageId === pas.id)
                                      resetPassageForm();
                                  }
                                )
                              }
                              className="p-1.5 text-[var(--danger)]"
                              aria-label="Delete passage"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pending Manual UPI Approvals */}
                {pendingUpiUsers.length > 0 && (
                  <div className="rounded-2xl border border-[var(--amber)] bg-[var(--surface)] p-5 space-y-3 sky-shadow">
                    <h2 className="text-base font-extrabold text-[var(--amber)]">
                      Pending UPI ID Verifications ({pendingUpiUsers.length})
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

            {tab === "orders" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div
                  data-tour="orders-ebook-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    E-Book &amp; PDF Orders ({ebookOrders.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[34rem] overflow-y-auto">
                    {ebookOrders.length === 0 ? (
                      <p className="py-6 text-xs text-[var(--muted)] text-center">
                        No E-Book orders yet.
                      </p>
                    ) : (
                      ebookOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {ord.ebookTitle} · ₹{ord.amountInr}
                            </p>
                            <p className="text-[11px] text-[var(--muted)] truncate">
                              {ord.userName} ({ord.userEmail}) ·{" "}
                              {ord.razorpayOrderId}
                            </p>
                            <span
                              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                ord.status === "paid"
                                  ? "bg-[var(--success-bg)] text-[var(--success)]"
                                  : ord.status === "failed"
                                  ? "bg-[var(--danger-bg)] text-[var(--danger)]"
                                  : "bg-[var(--amber-bg)] text-[var(--amber)]"
                              }`}
                            >
                              {ord.status.toUpperCase()}
                            </span>
                          </div>
                          {ord.status !== "paid" && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/orders", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      kind: "ebook",
                                      id: ord.id,
                                      approve: true,
                                    }),
                                  });
                                  flash("E-Book order approved & unlocked.");
                                  loadData();
                                }}
                                className="rounded-full bg-[var(--success)] px-3 py-1 text-[11px] font-bold text-white"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/orders", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      kind: "ebook",
                                      id: ord.id,
                                      approve: false,
                                    }),
                                  });
                                  flash("E-Book order rejected.");
                                  loadData();
                                }}
                                className="rounded-full bg-[var(--danger)] px-3 py-1 text-[11px] font-bold text-white"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div
                  data-tour="orders-upi-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Typing Pro Orders &amp; UPI Verifications (
                    {typingOrders.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[34rem] overflow-y-auto">
                    {typingOrders.length === 0 ? (
                      <p className="py-6 text-xs text-[var(--muted)] text-center">
                        No Typing Pro orders yet.
                      </p>
                    ) : (
                      typingOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {ord.name} ({ord.email})
                            </p>
                            <p className="text-[11px] text-[var(--muted)] truncate">
                              {ord.planTitle}
                              {ord.paymentRef ? ` · ${ord.paymentRef}` : ""}
                            </p>
                            <span
                              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                ord.status === "active"
                                  ? "bg-[var(--success-bg)] text-[var(--success)]"
                                  : ord.status === "pending_upi"
                                  ? "bg-[var(--amber-bg)] text-[var(--amber)]"
                                  : "bg-[var(--danger-bg)] text-[var(--danger)]"
                              }`}
                            >
                              {ord.status.toUpperCase()}
                            </span>
                          </div>
                          {ord.status === "pending_upi" && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/orders", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      kind: "typing",
                                      id: ord.id,
                                      approve: true,
                                      durationDays: 30,
                                    }),
                                  });
                                  flash(`Activated Typing Pro for ${ord.email}`);
                                  loadData();
                                }}
                                className="rounded-full bg-[var(--success)] px-3 py-1 text-[11px] font-bold text-white"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/orders", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      kind: "typing",
                                      id: ord.id,
                                      approve: false,
                                    }),
                                  });
                                  flash(`Rejected UPI for ${ord.email}`);
                                  loadData();
                                }}
                                className="rounded-full bg-[var(--danger)] px-3 py-1 text-[11px] font-bold text-white"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === "users" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div
                  data-tour="users-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Registered Users ({adminUsers.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[36rem] overflow-y-auto">
                    {adminUsers
                      .filter((u) => matchesSearch(u.name, u.email, u.role))
                      .map((u) => {
                      const sub = u.typingSubscription;
                      const isActive = sub?.status === "active";
                      return (
                        <div
                          key={u.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {u.name}{" "}
                              <span className="text-[11px] font-normal text-[var(--muted)]">
                                ({u.email})
                              </span>
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              Role: {u.role} ·{" "}
                              {isActive
                                ? `Typing Pro Active (${
                                    sub?.expiresAt
                                      ? new Date(
                                          sub.expiresAt
                                        ).toLocaleDateString("en-IN")
                                      : "Active"
                                  })`
                                : sub?.status
                                ? `Typing: ${sub.status}`
                                : "Free User"}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch("/api/admin/users", {
                                  method: "PATCH",
                                  headers: {
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    userId: u.id,
                                    action: isActive ? "extend" : "activate",
                                    durationDays: 30,
                                  }),
                                });
                                flash(
                                  `${isActive ? "Extended" : "Activated"} Typing Pro (+30d) for ${u.email}`
                                );
                                loadData();
                              }}
                              className="rounded-full bg-[var(--primary)] px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              {isActive ? "+30d Extend" : "Activate 30d"}
                            </button>
                            {isActive && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/users", {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      userId: u.id,
                                      action: "revoke",
                                    }),
                                  });
                                  flash(`Revoked Typing Pro for ${u.email}`);
                                  loadData();
                                }}
                                className="rounded-full bg-[var(--danger)] px-2.5 py-1 text-[11px] font-bold text-white"
                              >
                                Revoke
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  data-tour="users-subscribers"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Subscribers ({subscribers.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[36rem] overflow-y-auto">
                    {subscribers.length === 0 ? (
                      <p className="py-6 text-xs text-[var(--muted)] text-center">
                        No subscribers yet.
                      </p>
                    ) : (
                      subscribers.map((s) => (
                        <div
                          key={s.id}
                          className="py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {s.contact}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {s.channel.toUpperCase()} ·{" "}
                              {new Date(s.createdAt).toLocaleDateString("en-IN")}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              s.active
                                ? "bg-[var(--success-bg)] text-[var(--success)]"
                                : "border border-[var(--border)] text-[var(--muted)]"
                            }`}
                          >
                            {s.active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === "quiz" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  data-tour="quiz-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch("/api/admin/quiz", {
                      method: editingQuizId ? "PATCH" : "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        ...(editingQuizId ? { id: editingQuizId } : {}),
                        topicTag: qzTag,
                        quizDate: qzDate,
                        questionHi: qzHi,
                        questionEn: qzEn,
                        options: [
                          { hi: qzOpt0Hi, en: qzOpt0En },
                          { hi: qzOpt1Hi, en: qzOpt1En },
                          { hi: qzOpt2Hi, en: qzOpt2En },
                          { hi: qzOpt3Hi, en: qzOpt3En },
                        ],
                        correctIndex: qzCorrect,
                        explanationHi: qzExpHi,
                        explanationEn: qzExpEn,
                        active: qzActive,
                      }),
                    });
                    if (res.ok) {
                      flash(
                        editingQuizId
                          ? "Quiz question updated."
                          : "Quiz question added."
                      );
                      resetQuizForm();
                      loadData();
                    } else {
                      flash("Failed to save quiz question.", true);
                    }
                  }}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingQuizId ? "Edit Daily Quiz MCQ" : "Add Daily Quiz MCQ"}
                    </h2>
                    {editingQuizId && (
                      <button
                        type="button"
                        onClick={resetQuizForm}
                        className="text-xs font-bold text-[var(--muted)] hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div data-tour="articles-category" className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Category / Exam Tag (e.g. Indian Polity)"
                      value={qzTag}
                      onChange={(e) => setQzTag(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                    <input
                      type="date"
                      value={qzDate}
                      onChange={(e) => setQzDate(e.target.value)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Question (Hindi)"
                    value={qzHi}
                    onChange={(e) => setQzHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Question (English)"
                    value={qzEn}
                    onChange={(e) => setQzEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <div className="space-y-2">
                    <p className="text-[11px] font-extrabold text-[var(--primary)]">
                      4 Bilingual Options
                    </p>
                    {[
                      {
                        label: "Option A",
                        hi: qzOpt0Hi,
                        setHi: setQzOpt0Hi,
                        en: qzOpt0En,
                        setEn: setQzOpt0En,
                      },
                      {
                        label: "Option B",
                        hi: qzOpt1Hi,
                        setHi: setQzOpt1Hi,
                        en: qzOpt1En,
                        setEn: setQzOpt1En,
                      },
                      {
                        label: "Option C",
                        hi: qzOpt2Hi,
                        setHi: setQzOpt2Hi,
                        en: qzOpt2En,
                        setEn: setQzOpt2En,
                      },
                      {
                        label: "Option D",
                        hi: qzOpt3Hi,
                        setHi: setQzOpt3Hi,
                        en: qzOpt3En,
                        setEn: setQzOpt3En,
                      },
                    ].map((opt, idx) => (
                      <div key={idx} className="grid grid-cols-2 gap-2">
                        <input
                          required
                          placeholder={`${opt.label} (Hindi)`}
                          value={opt.hi}
                          onChange={(e) => opt.setHi(e.target.value)}
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                        />
                        <input
                          required
                          placeholder={`${opt.label} (English)`}
                          value={opt.en}
                          onChange={(e) => opt.setEn(e.target.value)}
                          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Correct Answer
                      </label>
                      <select
                        value={qzCorrect}
                        onChange={(e) => setQzCorrect(Number(e.target.value))}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                      >
                        <option value={0}>Option A (1st)</option>
                        <option value={1}>Option B (2nd)</option>
                        <option value={2}>Option C (3rd)</option>
                        <option value={3}>Option D (4th)</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-bold pt-4">
                      <input
                        type="checkbox"
                        checked={qzActive}
                        onChange={(e) => setQzActive(e.target.checked)}
                      />
                      Active in Daily Quiz
                    </label>
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Explanation (Hindi)"
                    value={qzExpHi}
                    onChange={(e) => setQzExpHi(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Explanation (English)"
                    value={qzExpEn}
                    onChange={(e) => setQzExpEn(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {editingQuizId ? "Update Question" : "Save Question"}
                  </button>
                </form>

                <div
                  data-tour="quiz-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <h2 className="text-base font-extrabold">
                    Daily Quiz Questions ({quizzes.length})
                  </h2>
                  <div className="divide-y divide-[var(--border)] max-h-[38rem] overflow-y-auto">
                    {quizzes
                      .filter((q) =>
                        matchesSearch(q.questionHi, q.questionEn, q.topicTag)
                      )
                      .map((q) => (
                      <div
                        key={q.id}
                        className="py-2.5 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold line-clamp-2">
                            {q.questionHi}
                          </p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {q.topicTag}
                            {q.quizDate ? ` · ${q.quizDate}` : ""} · Ans:{" "}
                            {["A", "B", "C", "D"][q.correctIndex] || "A"} ·{" "}
                            {q.active ? "Active" : "Hidden"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingQuizId(q.id);
                              setQzTag(q.topicTag || "");
                              setQzDate(q.quizDate || "");
                              setQzHi(q.questionHi || "");
                              setQzEn(q.questionEn || "");
                              setQzOpt0Hi(q.options?.[0]?.hi || "");
                              setQzOpt0En(q.options?.[0]?.en || "");
                              setQzOpt1Hi(q.options?.[1]?.hi || "");
                              setQzOpt1En(q.options?.[1]?.en || "");
                              setQzOpt2Hi(q.options?.[2]?.hi || "");
                              setQzOpt2En(q.options?.[2]?.en || "");
                              setQzOpt3Hi(q.options?.[3]?.hi || "");
                              setQzOpt3En(q.options?.[3]?.en || "");
                              setQzCorrect(q.correctIndex ?? 0);
                              setQzExpHi(q.explanationHi || "");
                              setQzExpEn(q.explanationEn || "");
                              setQzActive(q.active ?? true);
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(
                                q.questionEn || q.questionHi,
                                `/api/admin/quiz?id=${q.id}`,
                                () => {
                                  if (editingQuizId === q.id) resetQuizForm();
                                }
                              )
                            }
                            className="p-1.5 text-[var(--danger)]"
                            aria-label="Delete quiz question"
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

            {tab === "test-series" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch("/api/admin/test-series", {
                      method: editingTsId ? "PATCH" : "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        ...(editingTsId ? { id: editingTsId } : {}),
                        titleEn: tsTitleEn,
                        titleHi: tsTitleHi,
                        examCategory: tsCategory,
                        descriptionEn: tsDescEn,
                        descriptionHi: tsDescHi,
                        testCount: tsTestCount,
                        durationMinutes: tsDuration,
                        isPro: tsIsPro,
                        targetUrl: tsTargetUrl,
                        sortOrder: tsSortOrder,
                        active: tsActive,
                      }),
                    });
                    if (res.ok) {
                      flash(
                        editingTsId
                          ? "Test series updated."
                          : "Test series added."
                      );
                      resetTsForm();
                      loadData();
                    } else {
                      const err = (await res.json().catch(() => ({}))) as {
                        error?: string;
                      };
                      flash(err.error || "Failed to save test series.", true);
                    }
                  }}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 sky-shadow"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingTsId ? "Edit Test Series" : "Add Test Series"}
                    </h2>
                    {editingTsId && (
                      <button
                        type="button"
                        onClick={resetTsForm}
                        className="text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div data-tour="ts-category" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold">Exam Category</label>
                      <select
                        value={tsCategory}
                        onChange={(e) => setTsCategory(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      >
                        {TEST_SERIES_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold">Target Route / URL</label>
                      <input
                        value={tsTargetUrl}
                        onChange={(e) => setTsTargetUrl(e.target.value)}
                        placeholder="/quiz or /typing-test"
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold">Title (English)</label>
                    <input
                      value={tsTitleEn}
                      onChange={(e) => setTsTitleEn(e.target.value)}
                      required
                      placeholder="e.g. SSC CGL & CHSL Complete Mock Series"
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold">Title (Hindi)</label>
                    <input
                      value={tsTitleHi}
                      onChange={(e) => setTsTitleHi(e.target.value)}
                      required
                      placeholder="e.g. SSC CGL व CHSL संपूर्ण मॉक टेस्ट सीरीज़"
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                    />
                  </div>

                  <div data-tour="ts-category" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold">Description (English)</label>
                      <textarea
                        rows={2}
                        value={tsDescEn}
                        onChange={(e) => setTsDescEn(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold">Description (Hindi)</label>
                      <textarea
                        rows={2}
                        value={tsDescHi}
                        onChange={(e) => setTsDescHi(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div data-tour="ts-counts" className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold">No. of Tests</label>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={tsTestCount}
                        onChange={(e) => setTsTestCount(Number(e.target.value))}
                        required
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold">Duration (Min)</label>
                      <input
                        type="number"
                        min={5}
                        max={300}
                        value={tsDuration}
                        onChange={(e) => setTsDuration(Number(e.target.value))}
                        required
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold">Sort Order</label>
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        value={tsSortOrder}
                        onChange={(e) => setTsSortOrder(Number(e.target.value))}
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div data-tour="ts-pro-toggle" className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={tsIsPro}
                        onChange={(e) => setTsIsPro(e.target.checked)}
                      />
                      Pro (Paid / Locked)
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={tsActive}
                        onChange={(e) => setTsActive(e.target.checked)}
                      />
                      Active (Visible)
                    </label>
                  </div>

                  <button
                    type="submit"
                    data-tour="ts-save"
                    className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-white btn-primary-tactile"
                  >
                    {editingTsId ? "Update Test Series" : "Save Test Series"}
                  </button>
                </form>

                <div
                  data-tour="ts-list"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sky-shadow space-y-3"
                >
                  <h2 className="text-base font-extrabold">
                    Test Series ({testSeriesList.length})
                  </h2>
                  <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
                    {testSeriesList
                      .filter((ts) =>
                        matchesSearch(
                          ts.titleEn,
                          ts.titleHi,
                          ts.examCategory,
                          ts.targetUrl
                        )
                      )
                      .map((ts) => (
                      <div
                        key={ts.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--primary)]">
                              {ts.examCategory}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                ts.isPro
                                  ? "bg-[var(--amber-bg)] text-[var(--amber)]"
                                  : "bg-[var(--success-bg)] text-[var(--success)]"
                              }`}
                            >
                              {ts.isPro ? "PRO" : "FREE"}
                            </span>
                            {!ts.active && (
                              <span className="rounded-full bg-[var(--danger-bg)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--danger)]">
                                HIDDEN
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs font-bold text-[var(--ink)]">
                            {ts.titleEn}
                          </p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {ts.testCount} Tests · {ts.durationMinutes} Mins ·{" "}
                            {ts.targetUrl || "/quiz"}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch("/api/admin/test-series", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  id: ts.id,
                                  isPro: !ts.isPro,
                                }),
                              });
                              if (res.ok) {
                                flash(
                                  `Marked "${ts.titleEn}" as ${
                                    !ts.isPro ? "Pro" : "Free"
                                  }.`
                                );
                                loadData();
                              }
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--sky)]"
                          >
                            {ts.isPro ? "Make Free" : "Make Pro"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTsId(ts.id);
                              setTsTitleEn(ts.titleEn || "");
                              setTsTitleHi(ts.titleHi || "");
                              setTsCategory(ts.examCategory || TEST_SERIES_CATEGORIES[0]);
                              setTsDescEn(ts.descriptionEn || "");
                              setTsDescHi(ts.descriptionHi || "");
                              setTsTestCount(ts.testCount || 10);
                              setTsDuration(ts.durationMinutes || 60);
                              setTsIsPro(Boolean(ts.isPro));
                              setTsTargetUrl(ts.targetUrl || "/quiz");
                              setTsSortOrder(ts.sortOrder ?? 0);
                              setTsActive(ts.active ?? true);
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] bg-[var(--surface-soft)] rounded-lg hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(
                                ts.titleEn,
                                `/api/admin/test-series?id=${ts.id}`,
                                () => {
                                  if (editingTsId === ts.id) resetTsForm();
                                }
                              )
                            }
                            className="p-1.5 text-[var(--danger)]"
                            aria-label="Delete test series"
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

            {tab === "settings" && (
              <form
                onSubmit={handleSaveSettings}
                className="max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-6 sky-shadow"
              >
                <div data-tour="settings-social">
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
                <div data-tour="settings-ticker" className="border-t border-[var(--border)] pt-5 space-y-3">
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

                {/* Bottom Legal Disclaimer Ticker Manager */}
                <div
                  data-tour="settings-disclaimer"
                  className="border-t border-[var(--border)] pt-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold">
                        {lang === "hi"
                          ? "नीचे का कानूनी अस्वीकरण टिकर (Bottom Disclaimer Bar)"
                          : "Bottom Legal Disclaimer Ticker"}
                      </h3>
                      <p className="text-[11px] text-[var(--muted)]">
                        {lang === "hi"
                          ? "फुटर के सबसे नीचे चलने वाला कॉपीराइट व शैक्षिक अस्वीकरण।"
                          : "Calm scrolling copyright & educational fair-use notice shown at the bottom of the site."}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-bold">
                        <input
                          type="checkbox"
                          checked={disclaimerEnabled}
                          onChange={(e) =>
                            setDisclaimerEnabled(e.target.checked)
                          }
                        />
                        {lang === "hi" ? "दिखाएँ (Show)" : "Show Bar"}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setDisclaimerEn(DEFAULT_DISCLAIMER_EN);
                          setDisclaimerHi(DEFAULT_DISCLAIMER_HI);
                          setDisclaimerEnabled(true);
                        }}
                        className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold text-[var(--primary)] hover:border-[var(--sky)]"
                      >
                        {lang === "hi" ? "डिफ़ॉल्ट रीसेट करें" : "Reset Default"}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {lang === "hi"
                          ? "अस्वीकरण टेक्स्ट (English)"
                          : "Disclaimer Text (English)"}
                      </label>
                      <textarea
                        rows={3}
                        value={disclaimerEn}
                        onChange={(e) => setDisclaimerEn(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {lang === "hi"
                          ? "अस्वीकरण टेक्स्ट (हिंदी)"
                          : "Disclaimer Text (Hindi)"}
                      </label>
                      <textarea
                        rows={3}
                        value={disclaimerHi}
                        onChange={(e) => setDisclaimerHi(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-hindi"
                      />
                    </div>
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
                          checked={Boolean(sectionVis[key])}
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
                  data-tour="settings-save"
                  className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-bold text-white btn-primary-tactile"
                >
                  Save All Site Settings
                </button>
              </form>
            )}
            </div>
          )}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl space-y-4">
            <div className="space-y-1">
              <h3
                id="admin-delete-title"
                className="text-base font-extrabold text-[var(--ink)]"
              >
                {t.common.confirmDeleteTitle}
              </h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {t.common.confirmDeleteDesc(confirmDelete.label)}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--sky)] disabled:opacity-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={async () => {
                  setDeletingBusy(true);
                  try {
                    await confirmDelete.onConfirm();
                    setConfirmDelete(null);
                  } finally {
                    setDeletingBusy(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60"
              >
                {deletingBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{deletingBusy ? t.common.deleting : t.common.delete}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Onboarding & Interactive Guided Tour */}
      <AdminGuideModal
        open={guideOpen}
        lang={lang}
        onClose={handleCloseGuide}
        onJumpToTab={(nextTab) => {
          setTab(nextTab);
          setListSearch("");
        }}
      />

      {/* Contextual Live Spotlight Product Tour */}
      <AdminSpotlightTour
        key={`${tab}-${spotlightOpen ? "open" : "closed"}`}
        open={spotlightOpen}
        steps={ADMIN_SPOTLIGHT_TOURS[tab] || ADMIN_SPOTLIGHT_TOURS.overview}
        lang={lang}
        onClose={() => setSpotlightOpen(false)}
      />

      {/* Floating Toast Notification */}
      {(statusMsg || errMsg) && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-2.5 text-xs font-bold shadow-lg ${
            errMsg
              ? "border-[var(--danger)]/40 bg-[var(--danger-bg)] text-[var(--danger)]"
              : "border-[var(--success)]/40 bg-[var(--success-bg)] text-[var(--success)]"
          }`}
        >
          {errMsg || statusMsg}
        </div>
      )}
    </div>
  );
}
