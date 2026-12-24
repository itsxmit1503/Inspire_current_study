import { NextRequest, NextResponse } from "next/server";
import { verifySync } from "otplib";
import { connectToDatabase } from "@/lib/mongodb";
import {
  hashPassword,
  requireAdminSession,
  setAdminAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { AdminChangePasswordSchema } from "@/lib/validators";
import { sendAdminSecurityAlertEmail } from "@/lib/email";
import { UserModel } from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(
      `admin-change-pw:${ip}:${admin.userId}`,
      5,
      15 * 60 * 1000
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many password change attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = AdminChangePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid password update request.",
        },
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

    const user = await UserModel.findById(admin.userId).select(
      "+passwordHash +totpSecret"
    );
    if (!user || user.role !== "admin" || !user.passwordHash) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentValid = await verifyPassword(
      parsed.data.currentPassword,
      user.passwordHash
    );
    if (!currentValid) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    if (user.isTotpEnabled) {
      const code = parsed.data.totpCode?.trim();
      if (!code) {
        return NextResponse.json(
          { error: "6-digit authenticator code is required." },
          { status: 400 }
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
          { error: "Invalid 6-digit authenticator code." },
          { status: 400 }
        );
      }
    }

    user.passwordHash = await hashPassword(parsed.data.newPassword);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    const newToken = await signSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: "admin",
      tokenVersion: user.tokenVersion,
    });
    await setAdminAuthCookie(newToken);

    try {
      await sendAdminSecurityAlertEmail({
        adminEmail: user.email,
        action: "Admin password updated",
      });
    } catch (mailErr) {
      console.error("[admin change-password alert email error]", mailErr);
    }

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("[admin change-password Error]", error);
    return NextResponse.json(
      { error: "Unable to update admin password." },
      { status: 500 }
    );
  }
}
