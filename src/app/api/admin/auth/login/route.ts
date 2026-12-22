import { NextRequest, NextResponse } from "next/server";
import { verifySync } from "otplib";
import { connectToDatabase } from "@/lib/mongodb";
import { LoginSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  hashPassword,
  setAdminAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { UserModel } from "@/models/User";

function cleanEnvValue(value: string | undefined): string {
  return (value || "").trim().replace(/^["']|["']$/g, "").trim();
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`admin-login:${ip}`, 8, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many admin login attempts. Please wait and try again." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or password format." },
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

    // Sync or bootstrap seeded admin from env vars (trimmed & lowercased)
    const seedEmail = cleanEnvValue(process.env.ADMIN_SEED_EMAIL).toLowerCase();
    const seedPassword = cleanEnvValue(process.env.ADMIN_SEED_PASSWORD);

    let user = await UserModel.findOne({ email: parsed.data.email }).select(
      "+passwordHash +totpSecret"
    );

    if (!user && seedEmail && parsed.data.email === seedEmail) {
      const existingAdmin = await UserModel.findOne({ role: "admin" }).select(
        "+passwordHash +totpSecret"
      );
      if (existingAdmin && existingAdmin.passwordHash) {
        const matchesExisting = await verifyPassword(
          parsed.data.password,
          existingAdmin.passwordHash
        );
        if (matchesExisting) {
          existingAdmin.email = seedEmail;
          existingAdmin.isVerified = true;
          await existingAdmin.save();
          user = existingAdmin;
        }
      } else if (!existingAdmin && seedPassword) {
        const passwordHash = await hashPassword(seedPassword);
        user = await UserModel.create({
          name: "ICS Admin",
          email: seedEmail,
          passwordHash,
          role: "admin",
          isVerified: true,
        });
      }
    }

    if (!user || user.role !== "admin" || !user.passwordHash) {
      return NextResponse.json(
        { error: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const passwordOk = await verifyPassword(
      parsed.data.password,
      user.passwordHash
    );
    if (!passwordOk) {
      return NextResponse.json(
        { error: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    if (user.isTotpEnabled) {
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
      role: "admin",
      tokenVersion: user.tokenVersion ?? 0,
    });
    await setAdminAuthCookie(token);

    return NextResponse.json({
      ok: true,
      admin: {
        userId: String(user._id),
        email: user.email,
        name: user.name,
        role: "admin",
      },
    });
  } catch (error) {
    console.error("[admin-login Error]", error);
    return NextResponse.json(
      { error: "Admin authentication failed." },
      { status: 500 }
    );
  }
}
