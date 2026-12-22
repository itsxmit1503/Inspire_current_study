import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { VerifyOtpSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { OtpModel } from "@/models/Otp";
import { UserModel } from "@/models/User";

const MAX_OTP_ATTEMPTS = 5;

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`auth-verify:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = VerifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or 6-digit OTP format." },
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
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const otpDoc = await OtpModel.findOne({ email: parsed.data.email });
    if (!otpDoc || otpDoc.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "OTP expired or not found. Please request a new one." },
        { status: 400 }
      );
    }

    if (otpDoc.attempts >= MAX_OTP_ATTEMPTS) {
      await OtpModel.deleteOne({ _id: otpDoc._id });
      return NextResponse.json(
        { error: "Maximum OTP attempts exceeded. Request a new OTP." },
        { status: 429 }
      );
    }

    const matches = await verifyPassword(parsed.data.otp, otpDoc.otpHash);
    if (!matches) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return NextResponse.json(
        { error: "Incorrect OTP code." },
        { status: 400 }
      );
    }

    const user = await UserModel.findOneAndUpdate(
      { email: parsed.data.email },
      { $set: { isVerified: true } },
      { new: true }
    );

    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    await OtpModel.deleteMany({ email: parsed.data.email });

    const token = await signSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    });
    await setAuthCookie(token);

    return NextResponse.json({
      ok: true,
      user: {
        userId: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "OTP verification failed." },
      { status: 500 }
    );
  }
}
