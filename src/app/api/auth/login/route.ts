import { NextRequest, NextResponse } from "next/server";
import { verifySync } from "otplib";
import { connectToDatabase } from "@/lib/mongodb";
import { LoginSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  hashPassword,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { UserModel } from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`auth-login:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or password." },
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

    // Bootstrap seeded admin from env vars if no admin exists yet
    const seedEmail = (process.env.ADMIN_SEED_EMAIL || "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .trim()
      .toLowerCase();
    const seedPassword = (process.env.ADMIN_SEED_PASSWORD || "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .trim();
    if (
      seedEmail &&
      seedPassword &&
      parsed.data.email === seedEmail
    ) {
      const adminExists = await UserModel.exists({ role: "admin" });
      if (!adminExists) {
        const passwordHash = await hashPassword(seedPassword);
        await UserModel.create({
          name: "ICS Admin",
          email: seedEmail,
          passwordHash,
          role: "admin",
          isVerified: true,
        });
      }
    }

    const user = await UserModel.findOne({ email: parsed.data.email }).select(
      "+passwordHash +totpSecret"
    );

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordOk = await verifyPassword(
      parsed.data.password,
      user.passwordHash
    );
    if (!passwordOk) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!user.isVerified) {
      return NextResponse.json(
        { error: "Please verify your email OTP before signing in." },
        { status: 403 }
      );
    }

    if (user.role === "admin" && user.isTotpEnabled) {
      const code = parsed.data.totpCode?.trim();
      if (!code) {
        return NextResponse.json(
          {
            error: "6-digit authenticator code required.",
            requiresTotp: true,
          },
          { status: 401 }
        );
      }
      const totpResult = user.totpSecret
        ? verifySync({
            secret: user.totpSecret,
            token: code,
            epochTolerance: 30,
          })
        : { valid: false };
      if (!totpResult.valid) {
        return NextResponse.json(
          {
            error: "Invalid 6-digit authenticator code.",
            requiresTotp: true,
          },
          { status: 401 }
        );
      }
    }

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
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
