import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { SubscribeSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { SubscriberModel } from "@/models/Subscriber";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`subscribe:${ip}`, 8, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = SubscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid contact input." },
        { status: 400 }
      );
    }

    const turnstileOk = await verifyTurnstileToken(
      parsed.data.turnstileToken,
      ip
    );
    if (!turnstileOk) {
      return NextResponse.json(
        { error: "Captcha verification failed." },
        { status: 400 }
      );
    }

    const val = parsed.data.contact;
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const isPhone = /^(\+91[\s-]?)?[6-9]\d{9}$/.test(val.replace(/\s+/g, ""));
    if (!isEmail && !isPhone) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit WhatsApp number or email." },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (conn) {
      await SubscriberModel.updateOne(
        { contact: val },
        {
          $set: {
            contact: val,
            channel: isEmail ? "email" : "whatsapp",
            active: true,
          },
        },
        { upsert: true }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Subscription failed." },
      { status: 500 }
    );
  }
}
