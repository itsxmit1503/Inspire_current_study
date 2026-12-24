import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { isValidObjectId } from "@/lib/validators";
import { OrderModel } from "@/models/Order";
import { TypingOrderModel } from "@/models/TypingOrder";
import { TypingPlanModel } from "@/models/TypingPlan";
import { UserModel } from "@/models/User";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        notes?: Record<string, string>;
      };
    };
  };
}

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "Razorpay webhook secret not configured." },
        { status: 503 }
      );
    }

    const signature = req.headers.get("x-razorpay-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing webhook signature." },
        { status: 400 }
      );
    }

    const rawBody = await req.text();
    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const eventData = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const eventName = eventData.event || "";
    if (eventName !== "payment.captured" && eventName !== "order.paid") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const paymentEntity = eventData.payload?.payment?.entity;
    const orderEntity = eventData.payload?.order?.entity;
    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id || "";
    const notes = paymentEntity?.notes || orderEntity?.notes || {};

    if (razorpayOrderId) {
      const existingOrder = await OrderModel.findOne({ razorpayOrderId });
      if (existingOrder) {
        if (existingOrder.status !== "paid") {
          existingOrder.status = "paid";
          if (razorpayPaymentId) {
            existingOrder.razorpayPaymentId = razorpayPaymentId;
          }
          await existingOrder.save();
        }
        return NextResponse.json({ ok: true, type: "ebook" });
      }
    }

    // Typing Pro plan order (identified via server-set Razorpay order notes)
    const planId = notes.planId;
    const userId = notes.userId;
    if (planId && userId && isValidObjectId(planId) && isValidObjectId(userId)) {
      const [plan, user] = await Promise.all([
        TypingPlanModel.findById(planId).lean(),
        UserModel.findById(userId).select("typingSubscription"),
      ]);
      if (plan && user) {
        if (
          user.typingSubscription?.status === "active" &&
          razorpayPaymentId &&
          user.typingSubscription.paymentRef === razorpayPaymentId
        ) {
          return NextResponse.json({ ok: true, type: "typing", idempotent: true });
        }

        const expiresAt = new Date(
          Date.now() + plan.durationDays * 24 * 60 * 60 * 1000
        );
        if (razorpayOrderId) {
          await TypingOrderModel.updateOne(
            { razorpayOrderId, status: { $ne: "paid" } },
            {
              $set: {
                status: "paid",
                ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
              },
            }
          );
        }
        user.typingSubscription = {
          planTitle: plan.title,
          planId: String(plan._id),
          status: "active",
          expiresAt,
          paymentRef: razorpayPaymentId || razorpayOrderId || "webhook_verified",
        };
        await user.save();
        return NextResponse.json({ ok: true, type: "typing" });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[razorpay webhook Error]", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
