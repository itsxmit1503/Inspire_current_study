import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import { isValidObjectId, sanitizePlainText } from "@/lib/validators";
import { UserModel } from "@/models/User";
import { SubscriberModel } from "@/models/Subscriber";

const UserSubscriptionPatchSchema = z
  .object({
    userId: z.string().trim().min(1),
    action: z.enum(["activate", "extend", "revoke"]),
    durationDays: z.coerce.number().int().min(1).max(1095).default(30),
    planTitle: z
      .string()
      .trim()
      .max(80)
      .transform(sanitizePlainText)
      .optional(),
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

    const [users, subscribers] = await Promise.all([
      UserModel.find()
        .select("name email phone role isVerified typingSubscription createdAt")
        .sort({ createdAt: -1 })
        .limit(300)
        .lean(),
      SubscriberModel.find().sort({ createdAt: -1 }).limit(300).lean(),
    ]);

    return NextResponse.json({
      users: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        role: u.role,
        isVerified: u.isVerified,
        typingSubscription: u.typingSubscription
          ? {
              planTitle: u.typingSubscription.planTitle || "",
              status: u.typingSubscription.status || "expired",
              expiresAt: u.typingSubscription.expiresAt
                ? u.typingSubscription.expiresAt.toISOString()
                : null,
              paymentRef: u.typingSubscription.paymentRef || "",
            }
          : null,
        createdAt: u.createdAt.toISOString(),
      })),
      subscribers: subscribers.map((s) => ({
        id: String(s._id),
        contact: s.contact,
        channel: s.channel,
        active: s.active,
        createdAt: s.createdAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load users and subscribers." },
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
    const parsed = UserSubscriptionPatchSchema.safeParse(body);
    if (!parsed.success || !isValidObjectId(parsed.data.userId)) {
      return NextResponse.json(
        { error: "Invalid user subscription payload." },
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

    const { userId, action, durationDays, planTitle } = parsed.data;
    if (action === "revoke") {
      await UserModel.updateOne(
        { _id: userId },
        { $set: { "typingSubscription.status": "expired" } }
      );
      return NextResponse.json({ ok: true });
    }

    const existing = await UserModel.findById(userId)
      .select("typingSubscription")
      .lean();
    const now = Date.now();
    const currentExpiry = existing?.typingSubscription?.expiresAt
      ? new Date(existing.typingSubscription.expiresAt).getTime()
      : 0;
    const baseTime =
      action === "extend" && currentExpiry > now ? currentExpiry : now;
    const nextExpiry = new Date(baseTime + durationDays * 24 * 60 * 60 * 1000);

    await UserModel.updateOne(
      { _id: userId },
      {
        $set: {
          "typingSubscription.status": "active",
          "typingSubscription.planTitle":
            planTitle ||
            existing?.typingSubscription?.planTitle ||
            `Typing Pro (${durationDays} Days)`,
          "typingSubscription.expiresAt": nextExpiry,
          "typingSubscription.paymentRef":
            existing?.typingSubscription?.paymentRef || "ADMIN_MANUAL",
        },
      }
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update user subscription." },
      { status: 500 }
    );
  }
}
