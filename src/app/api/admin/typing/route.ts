import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import { ensureTypingSeeded } from "@/lib/typingService";
import {
  CouponInputSchema,
  isValidObjectId,
  TypingPlanPatchSchema,
} from "@/lib/validators";
import { TypingPlanModel } from "@/models/TypingPlan";
import { CouponModel } from "@/models/Coupon";
import { TypingPassageModel } from "@/models/TypingPassageModel";
import { UserModel } from "@/models/User";

const ApproveUpiSchema = z
  .object({
    userId: z.string().trim().min(1),
    approve: z.boolean(),
    durationDays: z.coerce.number().int().min(1).max(1095).default(30),
  })
  .strict();

const ToggleCouponSchema = z
  .object({
    couponId: z.string().trim().min(1),
    isActive: z.boolean(),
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

    await ensureTypingSeeded();

    const [plans, coupons, passages, pendingUpiUsers] = await Promise.all([
      TypingPlanModel.find().sort({ sortOrder: 1 }).lean(),
      CouponModel.find().sort({ updatedAt: -1 }).lean(),
      TypingPassageModel.find().sort({ createdAt: -1 }).lean(),
      UserModel.find({ "typingSubscription.status": "pending_upi" })
        .select("name email typingSubscription")
        .lean(),
    ]);

    return NextResponse.json({
      plans: plans.map((p) => ({ ...p, id: String(p._id) })),
      coupons: coupons.map((c) => ({
        ...c,
        id: String(c._id),
        validUntil: c.validUntil.toISOString(),
      })),
      passages: passages.map((p) => ({ ...p, id: String(p._id) })),
      pendingUpiUsers: pendingUpiUsers.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        typingSubscription: u.typingSubscription,
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load typing admin data." },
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
    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    if ("couponId" in body) {
      const parsedCoupon = ToggleCouponSchema.safeParse(body);
      if (!parsedCoupon.success || !isValidObjectId(parsedCoupon.data.couponId)) {
        return NextResponse.json(
          { error: "Invalid coupon toggle payload." },
          { status: 400 }
        );
      }
      await CouponModel.updateOne(
        { _id: parsedCoupon.data.couponId },
        { $set: { isActive: parsedCoupon.data.isActive } }
      );
      return NextResponse.json({ ok: true });
    }

    if ("userId" in body) {
      const parsed = ApproveUpiSchema.safeParse(body);
      if (!parsed.success || !isValidObjectId(parsed.data.userId)) {
        return NextResponse.json({ error: "Invalid approval payload." }, { status: 400 });
      }
      if (parsed.data.approve) {
        const expiresAt = new Date(
          Date.now() + parsed.data.durationDays * 24 * 60 * 60 * 1000
        );
        await UserModel.updateOne(
          { _id: parsed.data.userId },
          {
            $set: {
              "typingSubscription.status": "active",
              "typingSubscription.expiresAt": expiresAt,
            },
          }
        );
      } else {
        await UserModel.updateOne(
          { _id: parsed.data.userId },
          { $set: { "typingSubscription.status": "expired" } }
        );
      }
      return NextResponse.json({ ok: true });
    }

    const parsedPlan = TypingPlanPatchSchema.safeParse(body);
    if (!parsedPlan.success || !isValidObjectId(parsedPlan.data.id)) {
      return NextResponse.json(
        { error: "Invalid plan update payload." },
        { status: 400 }
      );
    }

    await TypingPlanModel.updateOne(
      { _id: parsedPlan.data.id },
      {
        $set: {
          price: parsedPlan.data.price,
          originalPrice: parsedPlan.data.originalPrice,
          discountBadge: parsedPlan.data.discountBadge || "",
          isActive: parsedPlan.data.isActive,
          isPopular: parsedPlan.data.isPopular,
        },
      }
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update typing plan." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = CouponInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid coupon payload." },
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

    await CouponModel.updateOne(
      { code: parsed.data.code },
      {
        $set: {
          code: parsed.data.code,
          discountType: parsed.data.discountType,
          discountPercent: parsed.data.discountPercent,
          flatOffInr: parsed.data.flatOffInr,
          scope: parsed.data.scope,
          selectedItemIds: parsed.data.selectedItemIds,
          validUntil: new Date(parsed.data.validUntil),
          isActive: parsed.data.isActive,
          requireCouponBeforeCheckout: parsed.data.requireCouponBeforeCheckout,
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to save coupon." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const couponId = req.nextUrl.searchParams.get("couponId") ?? "";
    if (!isValidObjectId(couponId)) {
      return NextResponse.json({ error: "Invalid Coupon ID." }, { status: 400 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    await CouponModel.deleteOne({ _id: couponId });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete coupon." },
      { status: 500 }
    );
  }
}
