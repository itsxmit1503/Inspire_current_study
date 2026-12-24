import { NextResponse } from "next/server";
import { getVerifiedSessionUser } from "@/lib/auth";
import { getPublicBootstrapData } from "@/lib/contentService";

export async function GET() {
  try {
    const session = await getVerifiedSessionUser();
    const data = await getPublicBootstrapData(session?.userId);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to load content." },
      { status: 500 }
    );
  }
}
