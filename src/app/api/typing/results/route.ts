import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getVerifiedSessionUser } from "@/lib/auth";
import { TypingResultInputSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { TypingResultModel } from "@/models/TypingResult";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`typing-res:${ip}`, 30, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    const user = await getVerifiedSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to save test history." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = TypingResultInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid result payload." },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json({ ok: true });
    }

    const created = await TypingResultModel.create({
      userId: user.userId,
      ...parsed.data,
    });

    return NextResponse.json(
      { ok: true, id: String(created._id) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to save typing result." },
      { status: 500 }
    );
  }
}
