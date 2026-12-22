import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { UserModel } from "@/models/User";
import { TypingResultModel } from "@/models/TypingResult";
import "@/models/Ebook";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const [user, paidOrders, typingResults] = await Promise.all([
      UserModel.findById(session.userId)
        .select("name email phone role typingSubscription createdAt")
        .lean(),
      OrderModel.find({ userId: session.userId, status: "paid" })
        .populate("ebookId", "titleEn titleHi subjectTag pages pdfUrl")
        .sort({ createdAt: -1 })
        .lean(),
      TypingResultModel.find({ userId: session.userId })
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
    ]);

    return NextResponse.json({
      authenticated: true,
      user: user
        ? {
            id: String(user._id),
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            role: user.role,
            typingSubscription: user.typingSubscription
              ? {
                  planTitle: user.typingSubscription.planTitle || "",
                  status: user.typingSubscription.status || "expired",
                  expiresAt: user.typingSubscription.expiresAt
                    ? user.typingSubscription.expiresAt.toISOString()
                    : null,
                }
              : null,
          }
        : null,
      purchasedEbooks: paidOrders.map((o) => {
        const eb = o.ebookId as unknown as {
          _id?: unknown;
          titleEn?: string;
          titleHi?: string;
          subjectTag?: string;
          pages?: number;
          pdfUrl?: string;
        } | null;
        return {
          orderId: String(o._id),
          ebookId: eb?._id ? String(eb._id) : "",
          titleEn: eb?.titleEn || "E-Book",
          titleHi: eb?.titleHi || "",
          subjectTag: eb?.subjectTag || "",
          pages: eb?.pages || 0,
          pdfUrl: eb?.pdfUrl || "",
          purchasedAt: o.createdAt.toISOString(),
        };
      }),
      typingResults: typingResults.map((r) => ({
        id: String(r._id),
        examCategory: r.examCategory,
        passageTitle: r.passageTitle,
        language: r.language,
        netWpm: r.netWpm,
        accuracyPct: r.accuracyPct,
        fullMistakes: r.fullMistakes,
        halfMistakes: r.halfMistakes,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load student dashboard." },
      { status: 500 }
    );
  }
}
