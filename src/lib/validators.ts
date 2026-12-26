import { z } from "zod";

/** Strip dangerous HTML tags/control chars to prevent stored XSS */
export function sanitizePlainText(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/** Clean up pasted Word (.docx) / Google Docs text while preserving Hindi/English paragraphs */
export function normalizeDocxText(input: string): string {
  return input
    .replace(/\r\n?/g, "\n")
    .replace(/\u00A0/g, " ")
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\u2026/g, "...")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

export function isValidObjectId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}

const safeUrlSchema = z
  .string()
  .trim()
  .url()
  .refine(
    (u) => u.startsWith("https://") || u.startsWith("http://"),
    "URL must use http or https"
  );

const safeUrlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (u) =>
      u === "" ||
      u.startsWith("https://") ||
      u.startsWith("http://") ||
      (u.startsWith("/") && !u.startsWith("//")),
    "Must be an http/https URL or local / path"
  );

export const SendOtpSchema = z
  .object({
    name: z.string().trim().min(2).max(80).transform(sanitizePlainText),
    email: z.string().trim().email().toLowerCase(),
    phone: z
      .string()
      .trim()
      .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Invalid Indian mobile number")
      .optional()
      .or(z.literal("")),
    password: z.string().min(8).max(100),
    turnstileToken: z.string().optional(),
  })
  .strict();

export const VerifyOtpSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits"),
    turnstileToken: z.string().optional(),
  })
  .strict();

export const ResendOtpSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
  })
  .strict();

export const ForgotPasswordSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    turnstileToken: z.string().optional(),
  })
  .strict();

export const ResetPasswordSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    code: z.string().trim().regex(/^\d{6}$/, "Reset code must be 6 digits"),
    newPassword: z.string().min(8).max(100),
  })
  .strict();

export const AdminChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required").max(100),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(100),
    confirmPassword: z.string().min(8).max(100),
    totpCode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "6-digit authenticator code required")
      .optional()
      .or(z.literal("")),
  })
  .strict()
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New password and confirm password do not match.",
    path: ["confirmPassword"],
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "New password must be different from current password.",
    path: ["newPassword"],
  });

export const LoginSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1).max(100),
    totpCode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "6-digit authenticator code required")
      .optional()
      .or(z.literal("")),
    turnstileToken: z.string().optional(),
  })
  .strict();

export const SubscribeSchema = z
  .object({
    contact: z.string().trim().min(5).max(120).transform(sanitizePlainText),
    turnstileToken: z.string().optional(),
  })
  .strict();

export const ContactSchema = z
  .object({
    name: z.string().trim().min(2).max(80).transform(sanitizePlainText),
    email: z.string().trim().email().toLowerCase(),
    subject: z.string().trim().min(3).max(140).transform(sanitizePlainText),
    message: z.string().trim().min(10).max(2000).transform(sanitizePlainText),
    turnstileToken: z.string().optional(),
  })
  .strict();

export const ArticleInputSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(3)
      .max(120)
      .regex(/^[a-z0-9-]+$/),
    category: z.enum([
      "National",
      "Economy",
      "MP Special",
      "Science",
      "Sports",
      "International",
    ]),
    dateLabelHi: z.string().trim().min(2).max(40).transform(sanitizePlainText),
    dateLabelEn: z.string().trim().min(2).max(40).transform(sanitizePlainText),
    readingTimeMin: z.coerce.number().int().min(1).max(30),
    headlineHi: z.string().trim().min(4).max(240).transform(sanitizePlainText),
    headlineEn: z.string().trim().min(4).max(240).transform(sanitizePlainText),
    summaryHi: z.string().trim().min(10).max(1000).transform(sanitizePlainText),
    summaryEn: z.string().trim().min(10).max(1000).transform(sanitizePlainText),
    bulletPointsHi: z
      .array(z.string().trim().min(2).max(400).transform(sanitizePlainText))
      .min(1)
      .max(10),
    bulletPointsEn: z
      .array(z.string().trim().min(2).max(400).transform(sanitizePlainText))
      .min(1)
      .max(10),
    examKeyPointHi: z
      .string()
      .trim()
      .min(4)
      .max(500)
      .transform(sanitizePlainText),
    examKeyPointEn: z
      .string()
      .trim()
      .min(4)
      .max(500)
      .transform(sanitizePlainText),
    relevantExams: z
      .array(z.string().trim().min(2).max(60).transform(sanitizePlainText))
      .max(10),
    imageUrl: safeUrlSchema.optional().or(z.literal("")),
    coverPublicId: z.string().trim().max(260).optional().or(z.literal("")),
    source: z.string().trim().max(80).transform(sanitizePlainText).optional(),
    published: z.boolean().default(true),
  })
  .strict();

export const ArticleUpdateSchema = z
  .object({
    id: z.string().refine(isValidObjectId, "Invalid article ID"),
    category: z
      .enum([
        "National",
        "Economy",
        "MP Special",
        "Science",
        "Sports",
        "International",
      ])
      .optional(),
    dateLabelHi: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .transform(sanitizePlainText)
      .optional(),
    dateLabelEn: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .transform(sanitizePlainText)
      .optional(),
    headlineHi: z
      .string()
      .trim()
      .min(4)
      .max(240)
      .transform(sanitizePlainText)
      .optional(),
    headlineEn: z
      .string()
      .trim()
      .min(4)
      .max(240)
      .transform(sanitizePlainText)
      .optional(),
    summaryHi: z
      .string()
      .trim()
      .min(10)
      .max(1000)
      .transform(sanitizePlainText)
      .optional(),
    summaryEn: z
      .string()
      .trim()
      .min(10)
      .max(1000)
      .transform(sanitizePlainText)
      .optional(),
    examKeyPointHi: z
      .string()
      .trim()
      .min(4)
      .max(500)
      .transform(sanitizePlainText)
      .optional(),
    examKeyPointEn: z
      .string()
      .trim()
      .min(4)
      .max(500)
      .transform(sanitizePlainText)
      .optional(),
    imageUrl: safeUrlSchema.optional().or(z.literal("")),
    coverPublicId: z.string().trim().max(260).optional().or(z.literal("")),
    source: z.string().trim().max(80).transform(sanitizePlainText).optional(),
  })
  .strict();

export const CommunityPostInputSchema = z
  .object({
    category: z
      .enum(["Inspiration", "Akashvani", "Exam Alert", "Current Affairs"])
      .default("Current Affairs"),
    captionHi: z.string().trim().min(3).max(1200).transform(sanitizePlainText),
    captionEn: z.string().trim().min(3).max(1200).transform(sanitizePlainText),
    images: z.array(safeUrlOrPathSchema).max(6).default([]),
    imagePublicIds: z.array(z.string().trim().max(260)).max(6).optional(),
    status: z.enum(["Published", "Scheduled", "Archived"]).default("Published"),
    scheduledAt: z.string().datetime().optional().or(z.literal("")),
  })
  .strict();

export const CommunityPostUpdateSchema = z
  .object({
    id: z.string().refine(isValidObjectId, "Invalid post ID"),
    category: z
      .enum(["Inspiration", "Akashvani", "Exam Alert", "Current Affairs"])
      .optional(),
    captionHi: z
      .string()
      .trim()
      .min(3)
      .max(1200)
      .transform(sanitizePlainText)
      .optional(),
    captionEn: z
      .string()
      .trim()
      .min(3)
      .max(1200)
      .transform(sanitizePlainText)
      .optional(),
    images: z.array(safeUrlOrPathSchema).max(6).optional(),
    imagePublicIds: z.array(z.string().trim().max(260)).max(6).optional(),
    status: z.enum(["Published", "Scheduled", "Archived"]).optional(),
  })
  .strict();

export const CommunityReactSchema = z
  .object({
    postId: z.string().trim().min(2).max(64),
  })
  .strict();

export const EbookInputSchema = z
  .object({
    kind: z.enum(["monthly", "ebook"]).default("ebook"),
    subjectTag: z.string().trim().min(2).max(40).transform(sanitizePlainText),
    titleHi: z.string().trim().min(2).max(160).transform(sanitizePlainText),
    titleEn: z.string().trim().min(2).max(160).transform(sanitizePlainText),
    subtitle: z.string().trim().max(200).transform(sanitizePlainText).default(""),
    issueNumber: z.string().trim().max(30).transform(sanitizePlainText).optional(),
    monthEn: z.string().trim().max(30).transform(sanitizePlainText).optional(),
    monthHi: z.string().trim().max(30).transform(sanitizePlainText).optional(),
    year: z.string().trim().max(10).transform(sanitizePlainText).optional(),
    languageTag: z
      .string()
      .trim()
      .max(40)
      .transform(sanitizePlainText)
      .default("Hindi + English"),
    pages: z.coerce.number().int().min(1).max(2000),
    fileSize: z.string().trim().max(30).transform(sanitizePlainText).default("3.5 MB"),
    isPaid: z.boolean().default(false),
    priceInr: z.coerce.number().min(0).max(50000).default(0),
    coverImageUrl: safeUrlOrPathSchema.optional().or(z.literal("")),
    coverPublicId: z.string().trim().max(260).optional().or(z.literal("")),
    previewImages: z.array(safeUrlOrPathSchema).max(4).optional(),
    pdfUrl: safeUrlOrPathSchema.refine((v) => v.length > 0, "PDF URL is required"),
    filePublicId: z.string().trim().max(260).optional().or(z.literal("")),
    fileResourceType: z.enum(["raw", "image"]).optional(),
    fileDeliveryType: z.enum(["upload", "authenticated", "private"]).optional(),
    topicsHi: z
      .array(z.string().trim().max(160).transform(sanitizePlainText))
      .max(20)
      .default([]),
    topics: z
      .array(z.string().trim().max(160).transform(sanitizePlainText))
      .max(20)
      .default([]),
    published: z.boolean().default(true),
  })
  .strict();

export const EbookUpdateSchema = z
  .object({
    id: z.string().refine(isValidObjectId, "Invalid E-Book ID"),
    kind: z.enum(["monthly", "ebook"]).optional(),
    subjectTag: z.string().trim().min(2).max(40).transform(sanitizePlainText).optional(),
    titleHi: z.string().trim().min(2).max(160).transform(sanitizePlainText).optional(),
    titleEn: z.string().trim().min(2).max(160).transform(sanitizePlainText).optional(),
    subtitle: z.string().trim().max(200).transform(sanitizePlainText).optional(),
    pages: z.coerce.number().int().min(1).max(2000).optional(),
    isPaid: z.boolean().optional(),
    priceInr: z.coerce.number().min(0).max(50000).optional(),
    coverImageUrl: safeUrlOrPathSchema.optional().or(z.literal("")),
    coverPublicId: z.string().trim().max(260).optional().or(z.literal("")),
    previewImages: z.array(safeUrlOrPathSchema).max(4).optional(),
    pdfUrl: safeUrlOrPathSchema.optional(),
    filePublicId: z.string().trim().max(260).optional().or(z.literal("")),
    fileResourceType: z.enum(["raw", "image"]).optional(),
    fileDeliveryType: z.enum(["upload", "authenticated", "private"]).optional(),
    published: z.boolean().optional(),
  })
  .strict();

const optionalText = (max = 200) =>
  z.string().trim().max(max).transform(sanitizePlainText).optional().or(z.literal(""));

export const ExamInputSchema = z
  .object({
    slug: optionalText(120),
    examName: z.string().trim().min(2).max(160).transform(sanitizePlainText),
    conductingBody: z
      .string()
      .trim()
      .min(2)
      .max(120)
      .transform(sanitizePlainText),
    alertType: z
      .enum(["Latest Job", "Admit Card", "Result", "Answer Key", "Syllabus"])
      .default("Latest Job"),
    status: z.enum(["Open", "Notification Soon", "Upcoming", "Closed"]),
    statusHi: z.string().trim().min(2).max(60).transform(sanitizePlainText),
    expectedDate: z.string().trim().min(2).max(80).transform(sanitizePlainText),
    categoryTag: z.string().trim().min(2).max(60).transform(sanitizePlainText),
    qualifications: z
      .array(
        z.enum(["8th Pass", "10th Pass", "12th Pass", "ITI Pass", "Graduate"])
      )
      .min(1),
    startDate: optionalText(60),
    lastDateToApply: optionalText(60),
    feeLastDate: optionalText(60),
    correctionDate: optionalText(60),
    examDate: optionalText(60),
    admitCardDate: optionalText(60),
    resultDate: optionalText(60),
    feeGenObcEws: optionalText(80),
    feeScStFemale: optionalText(80),
    paymentMode: optionalText(120),
    totalPosts: optionalText(60),
    ageLimit: optionalText(120),
    eligibilityNote: optionalText(1000),
    documentsRequired: z
      .array(z.string().trim().max(160).transform(sanitizePlainText))
      .max(20)
      .optional(),
    applyOnlineUrl: safeUrlOrPathSchema.optional(),
    notificationPdfUrl: safeUrlOrPathSchema.optional(),
    syllabusPdfUrl: safeUrlOrPathSchema.optional(),
    officialWebsiteUrl: safeUrlOrPathSchema.optional(),
    admitCardUrl: safeUrlOrPathSchema.optional(),
    resultUrl: safeUrlOrPathSchema.optional(),
  })
  .strict();

export const ExamUpdateSchema = ExamInputSchema.partial().extend({
  id: z.string().refine(isValidObjectId, "Invalid exam ID"),
});

export const SiteSettingsInputSchema = z
  .object({
    email: z.string().trim().email(),
    telegramUrl: safeUrlSchema,
    youtubeUrl: safeUrlSchema,
    instagramUrl: safeUrlSchema.optional().or(z.literal("")),
    whatsappChannelUrl: safeUrlSchema.optional().or(z.literal("")),
    upiId: z.string().trim().max(100).transform(sanitizePlainText).optional().or(z.literal("")),
    upiQrUrl: safeUrlSchema.optional().or(z.literal("")),
    tickerHeadlines: z
      .array(z.string().trim().min(2).max(180).transform(sanitizePlainText))
      .max(15)
      .optional(),
    tickerItems: z
      .array(
        z
          .object({
            id: z.string().trim().min(1).max(40),
            text: z.string().trim().min(2).max(180).transform(sanitizePlainText),
            link: z.string().trim().max(200).default("/#today"),
            enabled: z.boolean().default(true),
          })
          .strict()
      )
      .max(15)
      .optional(),
    bottomDisclaimerEnabled: z.boolean().optional(),
    bottomDisclaimerEn: z
      .string()
      .trim()
      .max(1200)
      .transform(sanitizePlainText)
      .optional()
      .or(z.literal("")),
    bottomDisclaimerHi: z
      .string()
      .trim()
      .max(1200)
      .transform(sanitizePlainText)
      .optional()
      .or(z.literal("")),
    sectionVisibility: z
      .object({
        news: z.boolean(),
        community: z.boolean(),
        monthly: z.boolean(),
        ebooks: z.boolean(),
        videos: z.boolean(),
        quiz: z.boolean(),
        typingSpotlight: z.boolean(),
        testSeries: z.boolean().optional(),
        exams: z.boolean(),
      })
      .strict()
      .optional(),
  })
  .strict();

export const UploadSignatureSchema = z
  .object({
    folder: z.enum(["articles", "community", "ebooks", "covers", "previews"]),
    resourceType: z.enum(["image", "raw"]),
    isPaid: z.boolean().optional().default(false),
    mimeType: z.enum([
      "application/pdf",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/avif",
      "image/gif",
    ]),
    fileSizeBytes: z.coerce
      .number()
      .int()
      .min(1)
      .max(50 * 1024 * 1024), // 50 MB max direct Cloudinary upload
  })
  .strict();

export const CreateOrderSchema = z
  .object({
    ebookId: z.string().trim().min(1).max(64),
  })
  .strict();

export const VerifyPaymentSchema = z
  .object({
    razorpay_order_id: z.string().trim().min(5).max(100),
    razorpay_payment_id: z.string().trim().min(5).max(100),
    razorpay_signature: z.string().trim().min(10).max(200),
  })
  .strict();

export const TypingResultInputSchema = z
  .object({
    examCategory: z.string().trim().min(2).max(60).transform(sanitizePlainText),
    passageTitle: z.string().trim().min(2).max(160).transform(sanitizePlainText),
    language: z.enum(["en", "hi"]),
    durationSec: z.coerce.number().int().min(1).max(3600),
    grossWpm: z.coerce.number().min(0).max(300),
    netWpm: z.coerce.number().min(0).max(300),
    accuracyPct: z.coerce.number().min(0).max(100),
    totalKeystrokes: z.coerce.number().int().min(0).max(50000),
    correctKeystrokes: z.coerce.number().int().min(0).max(50000),
    wrongKeystrokes: z.coerce.number().int().min(0).max(50000),
    fullMistakes: z.coerce.number().int().min(0).max(10000),
    halfMistakes: z.coerce.number().int().min(0).max(10000),
  })
  .strict();

export const TypingCheckoutSchema = z
  .object({
    planId: z.string().trim().min(1).max(64),
    couponCode: z.string().trim().max(24).optional().or(z.literal("")),
    method: z.enum(["razorpay", "upi"]),
    utrNumber: z
      .string()
      .trim()
      .regex(/^[a-zA-Z0-9]{8,30}$/, "Invalid UTR / Transaction Reference")
      .optional()
      .or(z.literal("")),
  })
  .strict();

export const TypingPlanPatchSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    price: z.coerce.number().min(1).max(50000),
    originalPrice: z.coerce.number().min(1).max(100000),
    discountBadge: z.string().trim().max(40).transform(sanitizePlainText).optional().or(z.literal("")),
    isActive: z.boolean(),
    isPopular: z.boolean(),
  })
  .strict();

export const CouponInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3)
      .max(24)
      .toUpperCase()
      .regex(/^[A-Z0-9]+$/, "Alphanumeric code only"),
    discountType: z.enum(["percent", "flat"]).default("percent"),
    discountPercent: z.coerce.number().int().min(0).max(90).default(20),
    flatOffInr: z.coerce.number().min(0).max(10000).default(0),
    scope: z.enum(["all", "ebooks", "typing", "selected"]).default("all"),
    selectedItemIds: z.array(z.string().trim().max(64)).max(50).default([]),
    validUntil: z.string().datetime(),
    isActive: z.boolean(),
    requireCouponBeforeCheckout: z.boolean().default(false),
  })
  .strict();

export const VideoClassInputSchema = z
  .object({
    youtubeId: z.string().trim().min(5).max(32).regex(/^[a-zA-Z0-9_-]+$/),
    youtubeUrl: safeUrlSchema,
    thumbnailUrl: safeUrlOrPathSchema.optional().or(z.literal("")),
    titleHi: z.string().trim().min(3).max(200).transform(sanitizePlainText),
    titleEn: z.string().trim().min(3).max(200).transform(sanitizePlainText),
    tag: z.string().trim().min(2).max(40).transform(sanitizePlainText),
    language: z.string().trim().min(2).max(30).default("Hindi"),
    duration: z.string().trim().min(2).max(20).default("15:00"),
    publishedLabel: z.string().trim().min(2).max(30).default("New"),
    descriptionHi: z.string().trim().min(5).max(600).transform(sanitizePlainText),
    descriptionEn: z.string().trim().min(5).max(600).transform(sanitizePlainText),
  })
  .strict();

export const VideoClassUpdateSchema = VideoClassInputSchema.partial().extend({
  id: z.string().refine(isValidObjectId, "Invalid video ID"),
});

export const TypingPassageInputSchema = z
  .object({
    category: z.enum([
      "SSC CGL/CHSL",
      "Railway NTPC",
      "CAPF / BSF HCM",
      "CRPF HCM",
      "SSB HCM",
      "MP Police / UP Police",
      "MP ASI (ESB)",
      "CPCT",
      "High Court",
      "State Exams",
    ]),
    language: z.enum(["en", "hi"]),
    title: z.string().trim().min(3).max(160).transform(sanitizePlainText),
    targetWpm: z.coerce.number().int().min(10).max(120).default(30),
    isFreeDemo: z.boolean().default(false),
    text: z.string().trim().min(20).max(15000).transform((v) => sanitizePlainText(normalizeDocxText(v))),
  })
  .strict();

export const TypingPassageUpdateSchema = TypingPassageInputSchema.partial().extend({
  id: z.string().refine(isValidObjectId, "Invalid passage ID"),
});

export const QuizInputSchema = z
  .object({
    topicTag: z.string().trim().min(2).max(80).transform(sanitizePlainText),
    quizDate: optionalText(40),
    questionHi: z.string().trim().min(4).max(500).transform(sanitizePlainText),
    questionEn: z.string().trim().min(4).max(500).transform(sanitizePlainText),
    options: z
      .array(
        z.object({
          hi: z.string().trim().min(1).max(200).transform(sanitizePlainText),
          en: z.string().trim().min(1).max(200).transform(sanitizePlainText),
        })
      )
      .length(4),
    correctIndex: z.coerce.number().int().min(0).max(3),
    explanationHi: z.string().trim().min(2).max(800).transform(sanitizePlainText),
    explanationEn: z.string().trim().min(2).max(800).transform(sanitizePlainText),
    active: z.boolean().default(true),
  })
  .strict();

export const QuizUpdateSchema = QuizInputSchema.partial().extend({
  id: z.string().refine(isValidObjectId, "Invalid quiz ID"),
});

export const TestSeriesInputSchema = z
  .object({
    titleEn: z.string().trim().min(3).max(160).transform(sanitizePlainText),
    titleHi: z.string().trim().min(3).max(160).transform(sanitizePlainText),
    examCategory: z.string().trim().min(2).max(60).transform(sanitizePlainText),
    descriptionEn: optionalText(400),
    descriptionHi: optionalText(400),
    testCount: z.coerce.number().int().min(1).max(500).default(10),
    durationMinutes: z.coerce.number().int().min(5).max(300).default(60),
    isPro: z.boolean().default(false),
    targetUrl: safeUrlOrPathSchema.optional().or(z.literal("")),
    sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
    active: z.boolean().default(true),
  })
  .strict();

export const TestSeriesUpdateSchema = TestSeriesInputSchema.partial().extend({
  id: z.string().refine(isValidObjectId, "Invalid test series ID"),
});
