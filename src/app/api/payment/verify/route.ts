import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { getVerifiedSessionUser } from "@/lib/auth";
import { VerifyPaymentSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { OrderModel } from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`pay-verify:${ip}`, 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification requests." },
        { status: 429 }
      );
    }

    const user = await getVerifiedSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = VerifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "Payment secret not configured." },
        { status: 503 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(
        `${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`
      )
      .digest("hex");

    const sigBuf = Buffer.from(parsed.data.razorpay_signature, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    const valid =
      sigBuf.length === expBuf.length &&
      crypto.timingSafeEqual(sigBuf, expBuf);

    if (!valid) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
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

    const order = await OrderModel.findOneAndUpdate(
      {
        razorpayOrderId: parsed.data.razorpay_order_id,
        userId: user.userId,
      },
      {
        $set: {
          razorpayPaymentId: parsed.data.razorpay_payment_id,
          status: "paid",
        },
      },
      { new: true }
    );

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      ebookId: String(order.ebookId),
    });
  } catch {
    return NextResponse.json(
      { error: "Payment verification error." },
      { status: 500 }
    );
  }
}
