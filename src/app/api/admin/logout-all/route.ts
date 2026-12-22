import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { clearAdminAuthCookie, requireAdminSession } from "@/lib/auth";
import { UserModel } from "@/models/User";

export async function POST() {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    await UserModel.findByIdAndUpdate(admin.userId, {
      $inc: { tokenVersion: 1 },
    });

    await clearAdminAuthCookie();

    return NextResponse.json({
      ok: true,
      message: "Logged out from all devices.",
    });
  } catch (error) {
    console.error("[admin logout-all Error]", error);
    return NextResponse.json(
      { error: "Failed to log out from all devices." },
      { status: 500 }
    );
  }
}
