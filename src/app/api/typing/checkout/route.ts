import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { connectToDatabase } from "@/lib/mongodb";
import { getVerifiedSessionUser } from "@/lib/auth";
import { isValidObjectId, TypingCheckoutSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { TypingPlanModel } from "@/models/TypingPlan";
import { TypingOrderModel } from "@/models/TypingOrder";
import { CouponModel } from "@/models/Coupon";
import { UserModel } from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`typing-pay:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests." },
        { status: 429 }
      );
    }

    const user = await getVerifiedSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before purchasing a Typing Pro plan." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = TypingCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout input." },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn || !isValidObjectId(parsed.data.planId)) {
      return NextResponse.json(
        { error: "Database or Plan ID unavailable." },
        { status: 400 }
      );
    }

    const plan = await TypingPlanModel.findById(parsed.data.planId).lean();
    if (!plan || !plan.isActive) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    // Server-side coupon calculation (never trust frontend discounted price)
    let finalPriceInr = plan.price;
    const code = parsed.data.couponCode?.trim().toUpperCase();
    if (code) {
      const coupon = await CouponModel.findOne({
        code,
        isActive: true,
        validUntil: { $gt: new Date() },
      }).lean();
      if (!coupon) {
        return NextResponse.json(
          { error: "Coupon code is invalid or expired." },
          { status: 400 }
        );
      }
      const scopeAllowed =
        coupon.scope === "all" ||
        coupon.scope === "typing" ||
        (coupon.scope === "selected" &&
          Array.isArray(coupon.selectedItemIds) &&
          coupon.selectedItemIds.includes(String(plan._id)));
      if (!scopeAllowed) {
        return NextResponse.json(
          { error: "This coupon is not valid for Typing Pro plans." },
          { status: 400 }
        );
      }
      if (coupon.discountType === "flat") {
        finalPriceInr = Math.max(1, Math.round(plan.price - (coupon.flatOffInr || 0)));
      } else {
        finalPriceInr = Math.max(
          1,
          Math.round(plan.price * (1 - (coupon.discountPercent || 0) / 100))
        );
      }
    }

    if (parsed.data.method === "upi") {
      const utr = parsed.data.utrNumber?.trim();
      if (!utr) {
        return NextResponse.json(
          { error: "Please enter your 12-digit UPI UTR / Reference number." },
          { status: 400 }
        );
      }

      await UserModel.updateOne(
        { _id: user.userId },
        {
          $set: {
            typingSubscription: {
              planTitle: plan.title,
              planId: String(plan._id),
              status: "pending_upi",
              paymentRef: `UTR:${utr}:INR${finalPriceInr}`,
            },
          },
        }
      );

      return NextResponse.json({
        ok: true,
        method: "upi",
        finalPriceInr,
        message:
          "UPI reference submitted! Admin will verify and activate your Typing Pro pass shortly.",
      });
    }

    // Razorpay checkout
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Razorpay KYC is pending. Please use the Manual UPI QR / UTR option.",
        },
        { status: 503 }
      );
    }

    const amountPaise = Math.round(finalPriceInr * 100);
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const rpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `tp_${String(plan._id).slice(-8)}_${Date.now()}`,
      notes: {
        planId: String(plan._id),
        userId: user.userId,
        amountPaise: String(amountPaise),
        durationDays: String(plan.durationDays),
      },
    });

    await TypingOrderModel.create({
      userId: user.userId,
      planId: plan._id,
      razorpayOrderId: rpOrder.id,
      amountPaise,
      currency: "INR",
      status: "created",
    });

    return NextResponse.json({
      ok: true,
      method: "razorpay",
      orderId: rpOrder.id,
      amount: amountPaise,
      currency: "INR",
      title: `Inspire Typing Pro — ${plan.title}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process checkout." },
      { status: 500 }
    );
  }
}
