import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { ResendOtpSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { hashPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email";
import { OtpModel } from "@/models/Otp";
import { UserModel } from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipRl = checkRateLimit(`auth-resend-ip:${ip}`, 6, 10 * 60 * 1000);
    if (!ipRl.allowed) {
      return NextResponse.json(
        { error: "Too many resend requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(ipRl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = ResendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email address." },
        { status: 400 }
      );
    }

    const emailRl = checkRateLimit(
      `auth-resend-email:${parsed.data.email}`,
      1,
      60 * 1000
    );
    if (!emailRl.allowed) {
      return NextResponse.json(
        {
          error: `Please wait ${emailRl.retryAfterSec}s before requesting another code.`,
        },
        { status: 429, headers: { "Retry-After": String(emailRl.retryAfterSec) } }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database is not configured on this environment." },
        { status: 503 }
      );
    }

    const user = await UserModel.findOne({ email: parsed.data.email }).lean();
    if (!user) {
      return NextResponse.json(
        { error: "Account not found. Please register again." },
        { status: 404 }
      );
    }
    if (user.isVerified) {
      return NextResponse.json(
        { error: "This email is already verified. Please sign in." },
        { status: 409 }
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

    const mailRes = await sendOtpEmail(parsed.data.email, otpCode, user.name);

    return NextResponse.json({
      ok: true,
      message: "A new 6-digit OTP has been sent to your email.",
      devPreview: mailRes.previewOnly ? true : undefined,
    });
  } catch (error) {
    console.error("[resend-otp Error]", error);
    return NextResponse.json(
      { error: "Unable to resend verification email right now." },
      { status: 500 }
    );
  }
}
