import { NextRequest, NextResponse } from "next/server";
import { generateSecret, generateURI, verifySync } from "otplib";
import QRCode from "qrcode";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { clearAdminAuthCookie, requireAdminSession } from "@/lib/auth";
import { UserModel } from "@/models/User";

const SecurityActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("setup") }),
  z.object({
    action: z.literal("enable"),
    code: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit code"),
  }),
  z.object({
    action: z.literal("disable"),
    code: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit code"),
  }),
  z.object({ action: z.literal("logout_all") }),
]);

export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const user = await UserModel.findById(admin.userId)
      .select("email isTotpEnabled tokenVersion")
      .lean();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      email: user.email,
      isTotpEnabled: Boolean(user.isTotpEnabled),
      tokenVersion: Number(user.tokenVersion ?? 0),
    });
  } catch (error) {
    console.error("Admin security GET failed:", error);
    return NextResponse.json({ error: "Failed to load security status" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = SecurityActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid security action" },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const user = await UserModel.findById(admin.userId).select("+totpSecret");
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = parsed.data;

    if (payload.action === "setup") {
      const secret = generateSecret();
      const otpauth = generateURI({
        issuer: "Inspire Current Study",
        label: user.email,
        secret,
      });
      const qrCodeDataUrl = await QRCode.toDataURL(otpauth);

      user.totpSecret = secret;
      user.isTotpEnabled = false;
      await user.save();

      return NextResponse.json({
        qrCodeDataUrl,
        manualKey: secret,
        isTotpEnabled: false,
      });
    }

    if (payload.action === "enable") {
      if (!user.totpSecret) {
        return NextResponse.json(
          { error: "Generate a 2FA QR code first." },
          { status: 400 }
        );
      }

      const check = verifySync({
        secret: user.totpSecret,
        token: payload.code,
        epochTolerance: 30,
      });
      if (!check.valid) {
        return NextResponse.json(
          { error: "Invalid 6-digit authenticator code." },
          { status: 400 }
        );
      }

      user.isTotpEnabled = true;
      await user.save();

      return NextResponse.json({
        isTotpEnabled: true,
        message: "Two-factor authentication enabled.",
      });
    }

    if (payload.action === "disable") {
      if (!user.isTotpEnabled || !user.totpSecret) {
        return NextResponse.json(
          { error: "2FA is not currently enabled." },
          { status: 400 }
        );
      }

      const check = verifySync({
        secret: user.totpSecret,
        token: payload.code,
        epochTolerance: 30,
      });
      if (!check.valid) {
        return NextResponse.json(
          { error: "Invalid 6-digit authenticator code." },
          { status: 400 }
        );
      }

      user.isTotpEnabled = false;
      user.totpSecret = undefined;
      await user.save();

      return NextResponse.json({
        isTotpEnabled: false,
        message: "Two-factor authentication disabled.",
      });
    }

    if (payload.action === "logout_all") {
      const updated = await UserModel.findByIdAndUpdate(
        user._id,
        { $inc: { tokenVersion: 1 } },
        { new: true }
      ).select("tokenVersion");

      await clearAdminAuthCookie();

      return NextResponse.json({
        loggedOutAll: true,
        tokenVersion: Number(updated?.tokenVersion ?? (user.tokenVersion ?? 0) + 1),
        message: "All active sessions have been revoked.",
      });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    console.error("Admin security POST failed:", error);
    return NextResponse.json({ error: "Security action failed" }, { status: 500 });
  }
}
