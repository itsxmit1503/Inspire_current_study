import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { ForgotPasswordSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { hashPassword } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/email";
import { UserModel } from "@/models/User";

const GENERIC_SUCCESS_MESSAGE =
  "If an account exists for this email, a 6-digit password reset code has been sent.";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`auth-forgot:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = ForgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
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

    const user = await UserModel.findOne({ email: parsed.data.email });
    if (user && user.role !== "admin") {
      const resetCode = String(crypto.randomInt(100000, 1000000));
      const resetOtpHash = await hashPassword(resetCode);
      const resetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      user.resetOtpHash = resetOtpHash;
      user.resetOtpExpiresAt = resetOtpExpiresAt;
      user.resetOtpAttempts = 0;
      await user.save();

      await sendPasswordResetEmail(user.email, resetCode, user.name);
    }

    return NextResponse.json({
      ok: true,
      message: GENERIC_SUCCESS_MESSAGE,
    });
  } catch (error) {
    console.error("[forgot-password Error]", error);
    return NextResponse.json(
      { error: "Unable to process password reset right now." },
      { status: 500 }
    );
  }
}
