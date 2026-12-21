import { connectToDatabase } from "@/lib/mongodb";
import { ArticleModel } from "@/models/Article";
import { CommunityPostModel } from "@/models/CommunityPost";
import { EbookModel } from "@/models/Ebook";
import { ExamModel } from "@/models/Exam";
import { QuizModel } from "@/models/Quiz";
import { SiteSettingsModel } from "@/models/SiteSettings";
import { OrderModel } from "@/models/Order";
import {
  COMMUNITY_POSTS,
  CURRENT_AFFAIRS,
  DAILY_QUIZ,
  DEFAULT_SITE_SETTINGS,
  EBOOKS,
  EXAM_CALENDAR,
  MONTHLY_PDFS,
} from "@/data/mockContent";

export async function ensureSeededIfConnected(): Promise<boolean> {
  const conn = await connectToDatabase();
  if (!conn) return false;

  const [
    articleCount,
    postCount,
    ebookCount,
    examCount,
    quizCount,
    settingsCount,
  ] = await Promise.all([
    ArticleModel.countDocuments(),
    CommunityPostModel.countDocuments(),
    EbookModel.countDocuments(),
    ExamModel.countDocuments(),
    QuizModel.countDocuments(),
    SiteSettingsModel.countDocuments(),
  ]);

  if (articleCount === 0) {
    await ArticleModel.insertMany(
      CURRENT_AFFAIRS.map((a) => ({
        slug: a.slug,
        category: a.category,
        dateLabelHi: a.dateLabelHi,
        dateLabelEn: a.dateLabelEn,
        readingTimeMin: a.readingTimeMin,
        headlineHi: a.headlineHi,
        headlineEn: a.headlineEn,
        summaryHi: a.summaryHi,
        summaryEn: a.summaryEn,
        bulletPointsHi: a.bulletPointsHi,
        bulletPointsEn: a.bulletPointsEn,
        examKeyPointHi: a.examKeyPointHi,
        examKeyPointEn: a.examKeyPointEn,
        relevantExams: a.relevantExams,
        published: true,
      }))
    );
  }

  if (postCount === 0) {
    await CommunityPostModel.insertMany(
      COMMUNITY_POSTS.map((p) => ({
        category: p.category,
        captionHi: p.captionHi,
        captionEn: p.captionEn,
        images: p.images,
        status: p.status,
        reactions: p.reactions,
      }))
    );
  }

  if (ebookCount === 0) {
    const monthlyDocs = MONTHLY_PDFS.map((m) => ({
      kind: "monthly" as const,
      subjectTag: `${m.monthEn} ${m.year}`,
      titleHi: `${m.monthHi} ${m.year} मासिक करेंट अफेयर्स`,
      titleEn: `${m.monthEn} ${m.year} Monthly Digest`,
      subtitle: `${m.issueNumber} · ${m.languageTag}`,
      issueNumber: m.issueNumber,
      monthEn: m.monthEn,
      monthHi: m.monthHi,
      year: m.year,
      languageTag: m.languageTag,
      pages: m.pages,
      fileSize: m.fileSize,
      isPaid: false,
      priceInr: 0,
      pdfUrl: m.pdfUrl,
      topicsHi: m.topicsHi,
      topics: m.topics,
      published: true,
    }));

    const ebookDocs = EBOOKS.map((b) => ({
      kind: "ebook" as const,
      subjectTag: b.subjectTag,
      titleHi: b.titleHi,
      titleEn: b.titleEn,
      subtitle: b.subtitle,
      languageTag: "Hindi + English",
      pages: b.pages,
      fileSize: "4.5 MB",
      isPaid: b.isPaid,
      priceInr: b.priceInr,
      pdfUrl: b.pdfUrl,
      topicsHi: [],
      topics: [],
      published: true,
    }));

    await EbookModel.insertMany([...monthlyDocs, ...ebookDocs]);
  }

  if (examCount === 0) {
    await ExamModel.insertMany(
      EXAM_CALENDAR.map((e) => ({
        examName: e.examName,
        conductingBody: e.conductingBody,
        status: e.status,
        statusHi: e.statusHi,
        expectedDate: e.expectedDate,
        categoryTag: e.categoryTag,
        qualifications: e.qualifications,
      }))
    );
  }

  if (quizCount === 0) {
    await QuizModel.insertMany(
      DAILY_QUIZ.map((q) => ({
        topicTag: q.topicTag,
        questionHi: q.questionHi,
        questionEn: q.questionEn,
        options: q.options,
        correctIndex: q.correctIndex,
        explanationHi: q.explanationHi,
        explanationEn: q.explanationEn,
        active: true,
      }))
    );
  }

  if (settingsCount === 0) {
    await SiteSettingsModel.create({
      key: "default",
      ...DEFAULT_SITE_SETTINGS,
    });
  }

  return true;
}

export async function getPublicBootstrapData(userId?: string) {
  const connected = await ensureSeededIfConnected();

  if (!connected) {
    return {
      dbConnected: false,
      articles: CURRENT_AFFAIRS,
      communityPosts: COMMUNITY_POSTS,
      ebooks: EBOOKS.map((b) => ({
        ...b,
        pdfUrl: b.isPaid ? undefined : b.pdfUrl,
        unlocked: !b.isPaid,
      })),
      monthlyPdfs: MONTHLY_PDFS.map((m) => ({
        ...m,
        isPaid: false,
        priceInr: 0,
        unlocked: true,
      })),
      exams: EXAM_CALENDAR,
      quiz: DAILY_QUIZ,
      settings: DEFAULT_SITE_SETTINGS,
    };
  }

  const [articles, posts, ebooksAll, exams, quiz, settingsDoc, paidOrders] =
    await Promise.all([
      ArticleModel.find({ published: true }).sort({ createdAt: -1 }).lean(),
      CommunityPostModel.find({ status: "Published" })
        .sort({ createdAt: -1 })
        .lean(),
      EbookModel.find({ published: true }).sort({ createdAt: -1 }).lean(),
      ExamModel.find().sort({ createdAt: 1 }).lean(),
      QuizModel.find({ active: true }).sort({ createdAt: 1 }).lean(),
      SiteSettingsModel.findOne({ key: "default" }).lean(),
      userId
        ? OrderModel.find({ userId, status: "paid" }).select("ebookId").lean()
        : Promise.resolve([]),
    ]);

  const unlockedSet = new Set(
    paidOrders.map((o) => String(o.ebookId))
  );

  const monthlyPdfs = ebooksAll
    .filter((e) => e.kind === "monthly")
    .map((m) => {
      const id = String(m._id);
      const unlocked = !m.isPaid || unlockedSet.has(id);
      return {
        id,
        monthEn: m.monthEn || m.titleEn,
        monthHi: m.monthHi || m.titleHi,
        year: m.year || "2026",
        issueNumber: m.issueNumber || "Issue",
        languageTag: m.languageTag,
        pages: m.pages,
        fileSize: m.fileSize,
        topics: m.topics,
        topicsHi: m.topicsHi,
        isPaid: m.isPaid,
        priceInr: m.priceInr,
        coverImageUrl: m.coverImageUrl,
        pdfUrl: m.pdfUrl,
        unlocked,
      };
    });

  const ebooks = ebooksAll
    .filter((e) => e.kind === "ebook")
    .map((b, idx) => {
      const id = String(b._id);
      const unlocked = !b.isPaid || unlockedSet.has(id);
      const tones = ["sky", "indigo", "amber", "emerald"] as const;
      const icons = ["globe", "landmark", "map-pin", "calculator"] as const;
      return {
        id,
        subjectTag: b.subjectTag,
        titleHi: b.titleHi,
        titleEn: b.titleEn,
        subtitle: b.subtitle,
        pages: b.pages,
        formatLabel: b.isPaid ? `₹${b.priceInr}` : "Free PDF",
        isPaid: b.isPaid,
        priceInr: b.priceInr,
        coverImageUrl: b.coverImageUrl,
        unlocked,
        accentTone: tones[idx % tones.length],
        iconKey: icons[idx % icons.length],
      };
    });

  return {
    dbConnected: true,
    articles: articles.map((a) => ({
      id: String(a._id),
      slug: a.slug,
      category: a.category,
      dateLabelHi: a.dateLabelHi,
      dateLabelEn: a.dateLabelEn,
      readingTimeMin: a.readingTimeMin,
      headlineHi: a.headlineHi,
      headlineEn: a.headlineEn,
      summaryHi: a.summaryHi,
      summaryEn: a.summaryEn,
      bulletPointsHi: a.bulletPointsHi,
      bulletPointsEn: a.bulletPointsEn,
      examKeyPointHi: a.examKeyPointHi,
      examKeyPointEn: a.examKeyPointEn,
      relevantExams: a.relevantExams,
    })),
    communityPosts: posts.map((p) => {
      const cat = p.category || "Current Affairs";
      const cleanImgs = (p.images || []).filter(
        (img) =>
          img &&
          !img.includes("logo.png") &&
          !img.includes("icon.png") &&
          !img.includes("ebook-ntpc-all-sub-gk-ics.png")
      );
      if (cleanImgs.length === 0) {
        const cap = (p.captionEn + " " + p.captionHi).toLowerCase();
        if (cat === "Inspiretion") {
          cleanImgs.push("/resources/inspiretion-quote.png");
        } else if (cap.includes("railway") || cap.includes("ntpc")) {
          cleanImgs.push("/resources/community-railway.jpg");
        } else if (cap.includes("police")) {
          cleanImgs.push("/resources/community-police.jpg");
        } else {
          cleanImgs.push("/resources/community-akashvani.jpg");
        }
      }
      return {
        id: String(p._id),
        category: cat,
        captionHi: p.captionHi,
        captionEn: p.captionEn,
        images: cleanImgs,
        status: p.status,
        reactions: p.reactions,
        createdAt: p.createdAt.toISOString(),
      };
    }),
    ebooks,
    monthlyPdfs,
    exams: exams.map((e) => ({
      id: String(e._id),
      examName: e.examName,
      conductingBody: e.conductingBody,
      status: e.status,
      statusHi: e.statusHi,
      expectedDate: e.expectedDate,
      categoryTag: e.categoryTag,
      qualifications: e.qualifications,
    })),
    quiz: quiz.map((q) => ({
      id: String(q._id),
      topicTag: q.topicTag,
      questionHi: q.questionHi,
      questionEn: q.questionEn,
      options: q.options,
      correctIndex: q.correctIndex,
      explanationHi: q.explanationHi,
      explanationEn: q.explanationEn,
    })),
    settings: settingsDoc
      ? {
          email: settingsDoc.email,
          telegramUrl: settingsDoc.telegramUrl,
          youtubeUrl: settingsDoc.youtubeUrl,
          instagramUrl:
            settingsDoc.instagramUrl ||
            "https://www.instagram.com/inspire_current_study01/",
          whatsappChannelUrl: settingsDoc.whatsappChannelUrl || "",
          tickerHeadlines: settingsDoc.tickerHeadlines,
        }
      : DEFAULT_SITE_SETTINGS,
  };
}
