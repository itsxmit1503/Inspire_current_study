import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { SendOtpSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { hashPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email";
import { OtpModel } from "@/models/Otp";
import { UserModel } from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`auth-otp:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many OTP requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = SendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration input." },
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

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database is not configured on this environment." },
        { status: 503 }
      );
    }

    const existing = await UserModel.findOne({ email: parsed.data.email }).lean();
    if (existing && existing.isVerified) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    if (!existing) {
      await UserModel.create({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || undefined,
        passwordHash,
        role: "user",
        isVerified: false,
      });
    } else {
      await UserModel.updateOne(
        { _id: existing._id },
        {
          $set: {
            name: parsed.data.name,
            phone: parsed.data.phone || undefined,
            passwordHash,
          },
        }
      );
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const otpHash = await hashPassword(otpCode);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OtpModel.deleteMany({ email: parsed.data.email });
    await OtpModel.create({
      email: parsed.data.email,
      otpHash,
      attempts: 0,
      expiresAt,
    });

    const mailRes = await sendOtpEmail(
      parsed.data.email,
      otpCode,
      parsed.data.name
    );

    return NextResponse.json({
      ok: true,
      message: "6-digit OTP sent to your email.",
      devPreview: mailRes.previewOnly ? true : undefined,
    });
  } catch (error) {
    console.error("[send-otp Error]", error);
    return NextResponse.json(
      { error: "Unable to send verification email right now. Please try again." },
      { status: 500 }
    );
  }
}
