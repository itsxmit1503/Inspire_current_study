import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import { isValidObjectId } from "@/lib/validators";
import { OrderModel } from "@/models/Order";
import { UserModel } from "@/models/User";
import { TypingPlanModel } from "@/models/TypingPlan";
import "@/models/Ebook";

const OrderActionSchema = z
  .object({
    kind: z.enum(["ebook", "typing"]),
    id: z.string().trim().min(1),
    approve: z.boolean(),
    durationDays: z.coerce.number().int().min(1).max(1095).default(30),
  })
  .strict();

export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const [ebookOrders, typingUsers] = await Promise.all([
      OrderModel.find()
        .populate("userId", "name email")
        .populate("ebookId", "titleEn priceInr")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      UserModel.find({
        "typingSubscription.status": { $in: ["pending_upi", "active", "expired"] },
      })
        .select("name email typingSubscription updatedAt")
        .sort({ updatedAt: -1 })
        .limit(200)
        .lean(),
    ]);

    return NextResponse.json({
      ebookOrders: ebookOrders.map((o) => {
        const u = o.userId as unknown as { name?: string; email?: string } | null;
        const eb = o.ebookId as unknown as { titleEn?: string; priceInr?: number } | null;
        return {
          id: String(o._id),
          userName: u?.name || "User",
          userEmail: u?.email || "",
          ebookTitle: eb?.titleEn || "E-Book",
          amountInr: Math.round((o.amountPaise || 0) / 100),
          razorpayOrderId: o.razorpayOrderId,
          razorpayPaymentId: o.razorpayPaymentId || "",
          status: o.status,
          createdAt: o.createdAt.toISOString(),
        };
      }),
      typingOrders: typingUsers.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        planTitle: u.typingSubscription?.planTitle || "Typing Pro",
        planId: u.typingSubscription?.planId || "",
        status: u.typingSubscription?.status || "expired",
        paymentRef: u.typingSubscription?.paymentRef || "",
        expiresAt: u.typingSubscription?.expiresAt
          ? u.typingSubscription.expiresAt.toISOString()
          : null,
        updatedAt: u.updatedAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load orders." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = OrderActionSchema.safeParse(body);
    if (!parsed.success || !isValidObjectId(parsed.data.id)) {
      return NextResponse.json(
        { error: "Invalid order verification payload." },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    if (parsed.data.kind === "ebook") {
      await OrderModel.updateOne(
        { _id: parsed.data.id },
        {
          $set: {
            status: parsed.data.approve ? "paid" : "failed",
          },
        }
      );
      return NextResponse.json({ ok: true });
    }

    // Typing Pro manual UPI verification
    if (parsed.data.approve) {
      const userDoc = await UserModel.findById(parsed.data.id)
        .select("typingSubscription")
        .lean();
      let days = parsed.data.durationDays;
      const planId = userDoc?.typingSubscription?.planId;
      if (planId && isValidObjectId(planId)) {
        const plan = await TypingPlanModel.findById(planId)
          .select("durationDays")
          .lean();
        if (plan?.durationDays) days = plan.durationDays;
      }
      const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      await UserModel.updateOne(
        { _id: parsed.data.id },
        {
          $set: {
            "typingSubscription.status": "active",
            "typingSubscription.expiresAt": expiresAt,
          },
        }
      );
    } else {
      await UserModel.updateOne(
        { _id: parsed.data.id },
        { $set: { "typingSubscription.status": "expired" } }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 500 }
    );
  }
}
