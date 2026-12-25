import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import { ensureSeededIfConnected } from "@/lib/contentService";
import { ArticleModel } from "@/models/Article";
import { CommunityPostModel } from "@/models/CommunityPost";
import { EbookModel } from "@/models/Ebook";
import { ExamModel } from "@/models/Exam";
import { OrderModel } from "@/models/Order";
import { TypingOrderModel } from "@/models/TypingOrder";
import { TypingPassageModel } from "@/models/TypingPassageModel";
import { TestSeriesModel } from "@/models/TestSeries";
import { SiteSettingsModel } from "@/models/SiteSettings";
import { SubscriberModel } from "@/models/Subscriber";
import { UserModel } from "@/models/User";
import { VideoClassModel } from "@/models/VideoClass";

export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    await ensureSeededIfConnected();

    const [
      articles,
      communityPosts,
      ebooks,
      exams,
      usersCount,
      paidEbookOrders,
      paidTypingOrders,
      activeTypingProCount,
      typingPassagesCount,
      testSeriesCount,
      subscribersCount,
      settings,
      videos,
    ] = await Promise.all([
      ArticleModel.find().sort({ createdAt: -1 }).lean(),
      CommunityPostModel.find().sort({ createdAt: -1 }).lean(),
      EbookModel.find().sort({ createdAt: -1 }).lean(),
      ExamModel.find().sort({ createdAt: 1 }).lean(),
      UserModel.countDocuments(),
      OrderModel.find({ status: "paid" }).select("amountPaise").lean(),
      TypingOrderModel.find({ status: "paid" }).select("amountPaise").lean(),
      UserModel.countDocuments({
        "typingSubscription.status": "active",
        $or: [
          { "typingSubscription.expiresAt": { $exists: false } },
          { "typingSubscription.expiresAt": null },
          { "typingSubscription.expiresAt": { $gt: new Date() } },
        ],
      }),
      TypingPassageModel.countDocuments(),
      TestSeriesModel.countDocuments(),
      SubscriberModel.countDocuments({ active: true }),
      SiteSettingsModel.findOne({ key: "default" }).lean(),
      VideoClassModel.find().sort({ createdAt: -1 }).lean(),
    ]);

    const ebookRevenuePaise = paidEbookOrders.reduce(
      (sum, o) => sum + (o.amountPaise || 0),
      0
    );
    const typingRevenuePaise = paidTypingOrders.reduce(
      (sum, o) => sum + (o.amountPaise || 0),
      0
    );
    const revenueInr = Math.round((ebookRevenuePaise + typingRevenuePaise) / 100);
    const paidOrdersCount = paidEbookOrders.length + paidTypingOrders.length;

    return NextResponse.json({
      stats: {
        articles: articles.length,
        communityPosts: communityPosts.length,
        ebooks: ebooks.length,
        users: usersCount,
        paidOrders: paidOrdersCount,
        revenueInr,
        activeTypingPro: activeTypingProCount,
        typingPassages: typingPassagesCount,
        testSeries: testSeriesCount,
        subscribers: subscribersCount,
      },
      articles: articles.map((a) => ({ ...a, id: String(a._id) })),
      communityPosts: communityPosts.map((p) => ({
        ...p,
        id: String(p._id),
        createdAt: p.createdAt.toISOString(),
      })),
      ebooks: Array.from(
        new Map(
          ebooks.map((e) => [e.pdfUrl || String(e._id), { ...e, id: String(e._id) }])
        ).values()
      ),
      exams: exams.map((e) => ({ ...e, id: String(e._id) })),
      videos: Array.from(
        new Map(
          videos.map((v) => [v.slug || v.titleEn || String(v._id), { ...v, id: String(v._id) }])
        ).values()
      ),
      settings,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load admin overview." },
      { status: 500 }
    );
  }
}
