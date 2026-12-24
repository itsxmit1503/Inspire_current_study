import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { getVerifiedSessionUser } from "@/lib/auth";
import { isValidObjectId } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { TypingPlanModel } from "@/models/TypingPlan";
import { TypingOrderModel } from "@/models/TypingOrder";
import { UserModel } from "@/models/User";

const VerifyTypingRazorpaySchema = z
  .object({
    planId: z.string().trim().min(1),
    razorpay_order_id: z.string().trim().min(5),
    razorpay_payment_id: z.string().trim().min(5),
    razorpay_signature: z.string().trim().min(10),
  })
  .strict();

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`typing-verify:${ip}`, 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification requests." },
        { status: 429 }
      );
    }

    const user = await getVerifiedSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = VerifyTypingRazorpaySchema.safeParse(body);
    if (!parsed.success || !isValidObjectId(parsed.data.planId)) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: "Razorpay secret not configured." },
        { status: 503 }
      );
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(
        `${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`
      )
      .digest("hex");

    const sigBuf = Buffer.from(parsed.data.razorpay_signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return NextResponse.json(
        { error: "Invalid payment signature." },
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

    const typingOrder = await TypingOrderModel.findOne({
      razorpayOrderId: parsed.data.razorpay_order_id,
      userId: user.userId,
    });

    if (!typingOrder) {
      return NextResponse.json(
        { error: "Order not found for this account." },
        { status: 404 }
      );
    }

    if (String(typingOrder.planId) !== parsed.data.planId) {
      return NextResponse.json(
        { error: "Plan mismatch for this payment order." },
        { status: 400 }
      );
    }

    if (typingOrder.status === "paid") {
      if (typingOrder.razorpayPaymentId === parsed.data.razorpay_payment_id) {
        const currentUser = await UserModel.findById(user.userId)
          .select("typingSubscription.expiresAt")
          .lean();
        return NextResponse.json({
          ok: true,
          idempotent: true,
          expiresAt: currentUser?.typingSubscription?.expiresAt
            ? currentUser.typingSubscription.expiresAt.toISOString()
            : undefined,
        });
      }
      return NextResponse.json(
        { error: "Order already verified with another payment." },
        { status: 409 }
      );
    }

    const paymentUsedElsewhere = await TypingOrderModel.exists({
      razorpayPaymentId: parsed.data.razorpay_payment_id,
      _id: { $ne: typingOrder._id },
    });
    if (paymentUsedElsewhere) {
      return NextResponse.json(
        { error: "Payment ID has already been used." },
        { status: 409 }
      );
    }

    const plan = await TypingPlanModel.findById(typingOrder.planId).lean();
    if (!plan) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    const lockedOrder = await TypingOrderModel.findOneAndUpdate(
      { _id: typingOrder._id, status: "created" },
      {
        $set: {
          status: "paid",
          razorpayPaymentId: parsed.data.razorpay_payment_id,
        },
      },
      { new: true }
    );
    if (!lockedOrder) {
      return NextResponse.json(
        { error: "Order already processed." },
        { status: 409 }
      );
    }

    const expiresAt = new Date(
      Date.now() + plan.durationDays * 24 * 60 * 60 * 1000
    );

    await UserModel.updateOne(
      { _id: user.userId },
      {
        $set: {
          typingSubscription: {
            planTitle: plan.title,
            planId: String(plan._id),
            status: "active",
            expiresAt,
            paymentRef: parsed.data.razorpay_payment_id,
          },
        },
      }
    );

    return NextResponse.json({ ok: true, expiresAt: expiresAt.toISOString() });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
