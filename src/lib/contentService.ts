import { connectToDatabase } from "@/lib/mongodb";
import { ArticleModel } from "@/models/Article";
import { CommunityPostModel } from "@/models/CommunityPost";
import { EbookModel } from "@/models/Ebook";
import { ExamModel } from "@/models/Exam";
import { QuizModel } from "@/models/Quiz";
import { SiteSettingsModel } from "@/models/SiteSettings";
import { OrderModel } from "@/models/Order";
import { VideoClassModel } from "@/models/VideoClass";
import { TestSeriesModel } from "@/models/TestSeries";
import { UserModel } from "@/models/User";
import {
  COMMUNITY_POSTS,
  CURRENT_AFFAIRS,
  DAILY_QUIZ,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEST_SERIES,
  EBOOKS,
  EXAM_CALENDAR,
  MONTHLY_PDFS,
  VIDEO_CLASSES,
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
    videoCount,
  ] = await Promise.all([
    ArticleModel.countDocuments(),
    CommunityPostModel.countDocuments(),
    EbookModel.countDocuments(),
    ExamModel.countDocuments(),
    QuizModel.countDocuments(),
    SiteSettingsModel.countDocuments(),
    VideoClassModel.countDocuments(),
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
        imageUrl: a.imageUrl || "",
        source: a.source || "",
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
  } else {
    // Migrate legacy "Inspiretion" category records in MongoDB to "Inspiration"
    await CommunityPostModel.updateMany(
      { category: "Inspiretion" as unknown as "Inspiration" },
      { $set: { category: "Inspiration" } }
    );

    // Ensure the seeded Inspiration quote post exists in MongoDB
    const hasInspiration = await CommunityPostModel.exists({
      category: "Inspiration",
    });
    if (!hasInspiration) {
      const insp = COMMUNITY_POSTS[0];
      await CommunityPostModel.create({
        category: insp.category,
        captionHi: insp.captionHi,
        captionEn: insp.captionEn,
        images: insp.images,
        status: insp.status,
        reactions: insp.reactions,
      });
    }
  }

  if (ebookCount === 0) {
    const monthlyDocs = MONTHLY_PDFS.map((m) => ({
      slug: m.id,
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
      isPaid: Boolean(m.isPaid),
      priceInr: m.priceInr ?? 0,
      coverImageUrl: m.coverImageUrl,
      pdfUrl: m.pdfUrl,
      topicsHi: m.topicsHi,
      topics: m.topics,
      published: true,
    }));

    const ebookDocs = EBOOKS.map((b) => ({
      slug: b.id,
      kind: "ebook" as const,
      subjectTag: b.subjectTag,
      titleHi: b.titleHi,
      titleEn: b.titleEn,
      subtitle: b.subtitle,
      languageTag: "Hindi + English",
      pages: b.pages,
      fileSize: b.pages > 100 ? "5.8 MB" : "2.5 MB",
      isPaid: b.isPaid,
      priceInr: b.priceInr,
      coverImageUrl: b.coverImageUrl,
      pdfUrl: b.pdfUrl,
      topicsHi: [],
      topics: [],
      published: true,
    }));

    await EbookModel.insertMany([...monthlyDocs, ...ebookDocs]);
  } else {
    // 1) Remove stale mock Issues (#09, #10, #11) and empty/placeholder URLs
    await EbookModel.deleteMany({
      $or: [
        { issueNumber: { $in: ["Issue #09", "Issue #10", "Issue #11"] } },
        { pdfUrl: { $in: ["", "#"] } },
      ],
    });

    // 2) Deduplicate any duplicate pdfUrl documents in MongoDB
    const existingAll = await EbookModel.find()
      .sort({ createdAt: 1 })
      .select("_id pdfUrl isPaid priceInr")
      .lean();
    const seenUrls = new Set<string>();
    const duplicateIds: string[] = [];
    for (const doc of existingAll) {
      const key = doc.pdfUrl || String(doc._id);
      if (seenUrls.has(key)) {
        duplicateIds.push(String(doc._id));
      } else {
        seenUrls.add(key);
      }
    }
    if (duplicateIds.length > 0) {
      await EbookModel.deleteMany({ _id: { $in: duplicateIds } });
    }

    // 3) Upsert/sync all real disk resources without deleting admin-added items
    for (const m of MONTHLY_PDFS) {
      if (m.pdfUrl && !seenUrls.has(m.pdfUrl)) {
        await EbookModel.create({
          slug: m.id,
          kind: "monthly",
          subjectTag: `${m.monthEn} ${m.year}`,
          titleHi: `${m.monthHi} ${m.year}`,
          titleEn: `${m.monthEn} ${m.year}`,
          subtitle: `${m.issueNumber} · ${m.languageTag}`,
          issueNumber: m.issueNumber,
          monthEn: m.monthEn,
          monthHi: m.monthHi,
          year: m.year,
          languageTag: m.languageTag,
          pages: m.pages,
          fileSize: m.fileSize,
          isPaid: Boolean(m.isPaid),
          priceInr: m.priceInr ?? 0,
          coverImageUrl: m.coverImageUrl,
          pdfUrl: m.pdfUrl,
          topicsHi: m.topicsHi,
          topics: m.topics,
          published: true,
        });
        seenUrls.add(m.pdfUrl);
      }
    }

    for (const b of EBOOKS) {
      if (b.pdfUrl && !seenUrls.has(b.pdfUrl)) {
        await EbookModel.create({
          slug: b.id,
          kind: "ebook",
          subjectTag: b.subjectTag,
          titleHi: b.titleHi,
          titleEn: b.titleEn,
          subtitle: b.subtitle,
          languageTag: "Hindi + English",
          pages: b.pages,
          fileSize: b.pages > 100 ? "5.8 MB" : "2.5 MB",
          isPaid: b.isPaid,
          priceInr: b.priceInr,
          coverImageUrl: b.coverImageUrl,
          pdfUrl: b.pdfUrl,
          topicsHi: [],
          topics: [],
          published: true,
        });
        seenUrls.add(b.pdfUrl);
      }
    }

    // Ensure Paid prices on Khel Ratna (₹29) & RPF Constable PYQ (₹49) if seeded earlier as free
    await EbookModel.updateOne(
      { slug: "pptx-khel-ratna", isPaid: false, priceInr: 0 },
      { $set: { isPaid: true, priceInr: 29 } }
    );
    await EbookModel.updateOne(
      { slug: "eb-rpf-con-pyq-1", isPaid: false, priceInr: 0 },
      { $set: { isPaid: true, priceInr: 49 } }
    );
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

  if (videoCount === 0) {
    await VideoClassModel.insertMany(
      VIDEO_CLASSES.map((v) => ({
        slug: v.slug || v.id,
        youtubeId: v.youtubeId,
        youtubeUrl: v.youtubeUrl,
        thumbnailUrl: v.thumbnailUrl,
        titleHi: v.titleHi,
        titleEn: v.titleEn,
        tag: v.tag,
        language: v.language,
        duration: v.duration,
        publishedLabel: v.publishedLabel,
        instructor: v.instructor,
        descriptionHi: v.descriptionHi,
        descriptionEn: v.descriptionEn,
        published: true,
      }))
    );
  } else {
    // Deduplicate VideoClassModel by slug/titleEn (keep 1 unique row per class)
    const existingVideos = await VideoClassModel.find()
      .sort({ createdAt: 1 })
      .select("_id slug titleEn")
      .lean();
    const seenKeys = new Set<string>();
    const dupVideoIds: string[] = [];
    for (const v of existingVideos) {
      const key = v.slug || v.titleEn;
      if (seenKeys.has(key)) {
        dupVideoIds.push(String(v._id));
      } else {
        seenKeys.add(key);
      }
    }
    if (dupVideoIds.length > 0) {
      await VideoClassModel.deleteMany({ _id: { $in: dupVideoIds } });
    }

    // Restore any missing seeded Video Classes without overwriting admin edits
    for (const v of VIDEO_CLASSES) {
      const slug = v.slug || v.id;
      const exists = await VideoClassModel.exists({
        $or: [{ slug }, { titleEn: v.titleEn }],
      });
      if (!exists) {
        await VideoClassModel.create({
          slug,
          youtubeId: v.youtubeId,
          youtubeUrl: v.youtubeUrl,
          thumbnailUrl: v.thumbnailUrl,
          titleHi: v.titleHi,
          titleEn: v.titleEn,
          tag: v.tag,
          language: v.language,
          duration: v.duration,
          publishedLabel: v.publishedLabel,
          instructor: v.instructor,
          descriptionHi: v.descriptionHi,
          descriptionEn: v.descriptionEn,
          published: true,
        });
      }
    }
  }

  return true;
}

async function ensureTestSeriesSeeded() {
  const count = await TestSeriesModel.countDocuments();
  if (count === 0) {
    await TestSeriesModel.insertMany(
      DEFAULT_TEST_SERIES.map((t) => ({
        titleEn: t.titleEn,
        titleHi: t.titleHi,
        examCategory: t.examCategory,
        descriptionEn: t.descriptionEn || "",
        descriptionHi: t.descriptionHi || "",
        testCount: t.testCount,
        durationMinutes: t.durationMinutes,
        isPro: t.isPro,
        targetUrl: t.targetUrl || "/quiz",
        sortOrder: t.sortOrder ?? 0,
        active: t.active ?? true,
      }))
    );
  }
}

export async function getPublicBootstrapData(userId?: string) {
  const connected = await ensureSeededIfConnected();
  if (connected) {
    await ensureTestSeriesSeeded();
  }

  if (!connected) {
    return {
      dbConnected: false,
      hasActivePro: false,
      articles: CURRENT_AFFAIRS,
      communityPosts: COMMUNITY_POSTS,
      ebooks: EBOOKS.map((b) => ({
        ...b,
        coverImageUrl: b.isPaid ? undefined : b.coverImageUrl,
        pdfUrl: b.isPaid ? undefined : b.pdfUrl,
        unlocked: !b.isPaid,
      })),
      monthlyPdfs: MONTHLY_PDFS.map((m) => ({
        ...m,
        coverImageUrl: m.isPaid ? undefined : m.coverImageUrl,
        pdfUrl: m.isPaid ? undefined : m.pdfUrl,
        unlocked: !m.isPaid,
      })),
      videos: VIDEO_CLASSES,
      exams: EXAM_CALENDAR,
      quiz: DAILY_QUIZ,
      testSeries: DEFAULT_TEST_SERIES.map((t) => ({
        ...t,
        unlocked: !t.isPro,
        targetUrl: t.isPro ? undefined : t.targetUrl,
      })),
      settings: DEFAULT_SITE_SETTINGS,
    };
  }

  const [
    articles,
    posts,
    ebooksAll,
    exams,
    quiz,
    settingsDoc,
    videos,
    paidOrders,
    testSeriesDocs,
    userDoc,
  ] = await Promise.all([
    ArticleModel.find({ published: true }).sort({ createdAt: -1 }).lean(),
    CommunityPostModel.find({ status: "Published" })
      .sort({ createdAt: -1 })
      .lean(),
    EbookModel.find({ published: true }).sort({ createdAt: -1 }).lean(),
    ExamModel.find().sort({ createdAt: 1 }).lean(),
    QuizModel.find({ active: true }).sort({ createdAt: 1 }).lean(),
    SiteSettingsModel.findOne({ key: "default" }).lean(),
    VideoClassModel.find({ published: true }).sort({ createdAt: -1 }).lean(),
    userId
      ? OrderModel.find({ userId, status: "paid" }).select("ebookId").lean()
      : Promise.resolve([]),
    TestSeriesModel.find({ active: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean(),
    userId
      ? UserModel.findById(userId).select("typingSubscription").lean()
      : Promise.resolve(null),
  ]);

  const sub = userDoc?.typingSubscription;
  const hasActivePro = Boolean(
    sub?.status === "active" &&
      (!sub.expiresAt || new Date(sub.expiresAt).getTime() > Date.now())
  );

  const unlockedSet = new Set(
    paidOrders.map((o) => String(o.ebookId))
  );

  const uniqueEbooksMap = new Map<string, (typeof ebooksAll)[number]>();
  for (const item of ebooksAll) {
    const key = (
      item.slug ||
      item.titleEn ||
      item.titleHi ||
      item.pdfUrl ||
      String(item._id)
    )
      .toLowerCase()
      .trim();
    const existing = uniqueEbooksMap.get(key);
    if (!existing) {
      uniqueEbooksMap.set(key, item);
    } else if (!existing.filePublicId && item.filePublicId) {
      uniqueEbooksMap.set(key, item);
    }
  }
  const uniqueEbooksAll = Array.from(uniqueEbooksMap.values());

  const uniquePostsMap = new Map<string, (typeof posts)[number]>();
  for (const p of posts) {
    const rawCat = String(p.category || "Current Affairs");
    const normCat = rawCat === "Inspiretion" ? "Inspiration" : rawCat;
    const key = `${normCat}::${(p.captionEn || p.captionHi || String(p._id))
      .toLowerCase()
      .trim()}`;
    if (!uniquePostsMap.has(key)) {
      uniquePostsMap.set(key, p);
    }
  }
  const uniquePosts = Array.from(uniquePostsMap.values());

  const monthlyPdfs = uniqueEbooksAll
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
        coverImageUrl: unlocked ? m.coverImageUrl : undefined,
        previewImages: Array.isArray(m.previewImages) ? m.previewImages.slice(0, 2) : [],
        pdfUrl: m.isPaid ? undefined : m.pdfUrl,
        unlocked,
      };
    });

  const ebooks = uniqueEbooksAll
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
        coverImageUrl: unlocked ? b.coverImageUrl : undefined,
        previewImages: Array.isArray(b.previewImages) ? b.previewImages.slice(0, 2) : [],
        unlocked,
        accentTone: tones[idx % tones.length],
        iconKey: icons[idx % icons.length],
      };
    });

  return {
    dbConnected: true,
    hasActivePro,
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
      imageUrl: a.imageUrl || undefined,
      source: a.source || undefined,
      createdAt: a.createdAt ? a.createdAt.toISOString() : undefined,
    })),
    communityPosts: uniquePosts.map((p) => {
      const rawCat = String(p.category || "Current Affairs");
      const cat = (rawCat === "Inspiretion" ? "Inspiration" : rawCat) as
        | "Inspiration"
        | "Akashvani"
        | "Exam Alert"
        | "Current Affairs";
      const cleanImgs = (p.images || []).filter(
        (img) =>
          img &&
          !img.includes("logo.png") &&
          !img.includes("icon.png") &&
          !img.includes("ebook-ntpc-all-sub-gk-ics.png") &&
          !img.includes("/resources/") &&
          !img.includes("inspiration-quote.png")
      );
      if (cleanImgs.length === 0) {
        const cap = (p.captionEn + " " + p.captionHi).toLowerCase();
        if (cat === "Inspiration") {
          cleanImgs.push("/images/community/inspiretion-quote.png");
        } else if (cap.includes("railway") || cap.includes("ntpc")) {
          cleanImgs.push("/images/community/community-railway.jpg");
        } else if (cap.includes("police")) {
          cleanImgs.push("/images/community/community-police.jpg");
        } else {
          cleanImgs.push("/images/community/community-akashvani.jpg");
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
    videos: Array.from(
      new Map(
        videos.map((v) => [
          v.slug || v.titleEn,
          {
            id: String(v._id),
            slug: v.slug || undefined,
            youtubeId: v.youtubeId,
            youtubeUrl: v.youtubeUrl,
            thumbnailUrl: v.thumbnailUrl,
            titleHi: v.titleHi,
            titleEn: v.titleEn,
            tag: v.tag,
            language: v.language,
            duration: v.duration,
            publishedLabel: v.publishedLabel,
            instructor: v.instructor,
            descriptionHi: v.descriptionHi,
            descriptionEn: v.descriptionEn,
            chapters: [],
          },
        ])
      ).values()
    ),
    exams: exams.map((e) => ({
      id: String(e._id),
      slug: e.slug || "",
      examName: e.examName,
      conductingBody: e.conductingBody,
      alertType: e.alertType || "Latest Job",
      status: e.status,
      statusHi: e.statusHi,
      expectedDate: e.expectedDate,
      categoryTag: e.categoryTag,
      qualifications: e.qualifications,
      startDate: e.startDate || "",
      lastDateToApply: e.lastDateToApply || "",
      feeLastDate: e.feeLastDate || "",
      correctionDate: e.correctionDate || "",
      examDate: e.examDate || "",
      admitCardDate: e.admitCardDate || "",
      resultDate: e.resultDate || "",
      feeGenObcEws: e.feeGenObcEws || "",
      feeScStFemale: e.feeScStFemale || "",
      paymentMode: e.paymentMode || "",
      totalPosts: e.totalPosts || "",
      ageLimit: e.ageLimit || "",
      eligibilityNote: e.eligibilityNote || "",
      documentsRequired: e.documentsRequired || [],
      applyOnlineUrl: e.applyOnlineUrl || "",
      notificationPdfUrl: e.notificationPdfUrl || "",
      syllabusPdfUrl: e.syllabusPdfUrl || "",
      officialWebsiteUrl: e.officialWebsiteUrl || "",
      admitCardUrl: e.admitCardUrl || "",
      resultUrl: e.resultUrl || "",
    })),
    quiz: quiz.map((q) => ({
      id: String(q._id),
      topicTag: q.topicTag,
      quizDate: q.quizDate || "",
      questionHi: q.questionHi,
      questionEn: q.questionEn,
      options: q.options,
      correctIndex: q.correctIndex,
      explanationHi: q.explanationHi,
      explanationEn: q.explanationEn,
    })),
    testSeries: testSeriesDocs.map((t) => {
      const unlocked = !t.isPro || hasActivePro;
      return {
        id: String(t._id),
        titleEn: t.titleEn,
        titleHi: t.titleHi,
        examCategory: t.examCategory,
        descriptionEn: t.descriptionEn || "",
        descriptionHi: t.descriptionHi || "",
        testCount: t.testCount,
        durationMinutes: t.durationMinutes,
        isPro: t.isPro,
        unlocked,
        targetUrl: unlocked ? t.targetUrl || "/quiz" : undefined,
        sortOrder: t.sortOrder ?? 0,
        active: t.active,
      };
    }),
    settings: settingsDoc
      ? {
          email: settingsDoc.email,
          telegramUrl: settingsDoc.telegramUrl,
          youtubeUrl:
            !settingsDoc.youtubeUrl ||
            settingsDoc.youtubeUrl.includes("youtube.com/@ics72")
              ? "https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w"
              : settingsDoc.youtubeUrl,
          instagramUrl:
            settingsDoc.instagramUrl ||
            "https://www.instagram.com/inspire_current_study01/",
          whatsappChannelUrl: settingsDoc.whatsappChannelUrl || "",
          upiId: settingsDoc.upiId || "",
          upiQrUrl: settingsDoc.upiQrUrl || "",
          tickerHeadlines:
            settingsDoc.tickerItems && settingsDoc.tickerItems.length > 0
              ? settingsDoc.tickerItems
                  .filter((t) => t.enabled)
                  .map((t) => t.text)
              : settingsDoc.tickerHeadlines,
          tickerItems:
            settingsDoc.tickerItems && settingsDoc.tickerItems.length > 0
              ? settingsDoc.tickerItems
              : DEFAULT_SITE_SETTINGS.tickerItems,
          bottomDisclaimerEnabled:
            typeof settingsDoc.bottomDisclaimerEnabled === "boolean"
              ? settingsDoc.bottomDisclaimerEnabled
              : true,
          bottomDisclaimerEn: settingsDoc.bottomDisclaimerEn || "",
          bottomDisclaimerHi: settingsDoc.bottomDisclaimerHi || "",
          sectionVisibility:
            settingsDoc.sectionVisibility ||
            DEFAULT_SITE_SETTINGS.sectionVisibility,
        }
      : DEFAULT_SITE_SETTINGS,
  };
}
