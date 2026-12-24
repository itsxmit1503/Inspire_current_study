import { NextResponse } from "next/server";
import { getVerifiedSessionUser } from "@/lib/auth";
import { getTypingBootstrap } from "@/lib/typingService";

export async function GET() {
  try {
    const user = await getVerifiedSessionUser();
    const data = await getTypingBootstrap(user?.userId);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Unable to load typing data." },
      { status: 500 }
    );
  }
}
