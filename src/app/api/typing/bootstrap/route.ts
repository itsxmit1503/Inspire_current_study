import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getTypingBootstrap } from "@/lib/typingService";

export async function GET() {
  try {
    const user = await getSessionUser();
    const data = await getTypingBootstrap(user?.userId);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Unable to load typing data." },
      { status: 500 }
    );
  }
}
