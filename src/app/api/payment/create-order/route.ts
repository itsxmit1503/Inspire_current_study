import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { connectToDatabase } from "@/lib/mongodb";
import { getVerifiedSessionUser } from "@/lib/auth";
import { CreateOrderSchema, isValidObjectId } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { EbookModel } from "@/models/Ebook";
import { OrderModel } from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`pay-create:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many payment attempts." },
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
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success || !isValidObjectId(parsed.data.ebookId)) {
      return NextResponse.json(
        { error: "Invalid E-Book ID." },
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

    // Fetch real price directly from MongoDB — never trust client price
    const ebook = await EbookModel.findById(parsed.data.ebookId).lean();
    if (!ebook || !ebook.published) {
      return NextResponse.json(
        { error: "E-Book not found." },
        { status: 404 }
      );
    }

    const isPaidItem = Boolean(ebook.isPaid) || Number(ebook.priceInr) > 0;
    if (!isPaidItem || ebook.priceInr <= 0) {
      return NextResponse.json(
        { error: "This E-Book is free and does not require payment." },
        { status: 400 }
      );
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured." },
        { status: 503 }
      );
    }

    const amountPaise = Math.round(ebook.priceInr * 100);
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const rpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `ics_${String(ebook._id).slice(-8)}_${Date.now()}`,
      notes: {
        ebookId: String(ebook._id),
        userId: user.userId,
      },
    });

    await OrderModel.create({
      userId: user.userId,
      ebookId: ebook._id,
      razorpayOrderId: rpOrder.id,
      amountPaise,
      currency: "INR",
      status: "created",
    });

    return NextResponse.json({
      orderId: rpOrder.id,
      amount: amountPaise,
      currency: "INR",
      title: ebook.titleEn,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to create payment order." },
      { status: 500 }
    );
  }
}
