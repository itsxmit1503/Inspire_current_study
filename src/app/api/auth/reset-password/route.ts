import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ResetPasswordSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { UserModel } from "@/models/User";

const MAX_RESET_ATTEMPTS = 5;

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`auth-reset:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many password reset attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = ResetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid email, 6-digit code, or password (min 8 chars).",
        },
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

    const user = await UserModel.findOne({ email: parsed.data.email }).select(
      "+resetOtpHash +resetOtpExpiresAt +resetOtpAttempts"
    );

    if (
      !user ||
      user.role === "admin" ||
      !user.resetOtpHash ||
      !user.resetOtpExpiresAt ||
      user.resetOtpExpiresAt.getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "Reset code expired or invalid. Please request a new one." },
        { status: 400 }
      );
    }

    const attempts = user.resetOtpAttempts ?? 0;
    if (attempts >= MAX_RESET_ATTEMPTS) {
      user.resetOtpHash = undefined;
      user.resetOtpExpiresAt = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return NextResponse.json(
        { error: "Maximum reset attempts exceeded. Please request a new code." },
        { status: 429 }
      );
    }

    const matches = await verifyPassword(parsed.data.code, user.resetOtpHash);
    if (!matches) {
      user.resetOtpAttempts = attempts + 1;
      await user.save();
      return NextResponse.json(
        { error: "Incorrect 6-digit reset code." },
        { status: 400 }
      );
    }

    user.passwordHash = await hashPassword(parsed.data.newPassword);
    user.resetOtpHash = undefined;
    user.resetOtpExpiresAt = undefined;
    user.resetOtpAttempts = 0;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    return NextResponse.json({
      ok: true,
      message: "Your password has been reset. Please sign in with your new password.",
    });
  } catch (error) {
    console.error("[reset-password Error]", error);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 }
    );
  }
}
