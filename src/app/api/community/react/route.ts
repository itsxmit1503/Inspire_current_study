import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { CommunityReactSchema, isValidObjectId } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { CommunityPostModel } from "@/models/CommunityPost";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`community-react:${ip}`, 30, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many reactions." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = CommunityReactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const conn = await connectToDatabase();
    if (!conn || !isValidObjectId(parsed.data.postId)) {
      return NextResponse.json({ ok: true });
    }

    const updated = await CommunityPostModel.findByIdAndUpdate(
      parsed.data.postId,
      { $inc: { reactions: 1 } },
      { new: true }
    ).select("reactions");

    return NextResponse.json({
      ok: true,
      reactions: updated?.reactions ?? undefined,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not record reaction." },
      { status: 500 }
    );
  }
}
