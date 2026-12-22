import { NextResponse } from "next/server";
import { clearAuthCookie, getVerifiedSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getVerifiedSessionUser();
  if (!user) {
    await clearAuthCookie();
  }
  return NextResponse.json({ user });
}
