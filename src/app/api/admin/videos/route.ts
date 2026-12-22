import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import {
  isValidObjectId,
  VideoClassInputSchema,
  VideoClassUpdateSchema,
} from "@/lib/validators";
import { VideoClassModel } from "@/models/VideoClass";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = VideoClassInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid video class fields." },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const created = await VideoClassModel.findOneAndUpdate(
      { youtubeId: parsed.data.youtubeId },
      {
        $set: {
          ...parsed.data,
          thumbnailUrl:
            parsed.data.thumbnailUrl ||
            `https://img.youtube.com/vi/${parsed.data.youtubeId}/hqdefault.jpg`,
          published: true,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(
      { ok: true, id: String(created._id) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create video class." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = VideoClassUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid video class update fields." },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const { id, ...updates } = parsed.data;
    if (updates.youtubeId && !updates.thumbnailUrl) {
      updates.thumbnailUrl = `https://img.youtube.com/vi/${updates.youtubeId}/hqdefault.jpg`;
    }
    await VideoClassModel.updateOne({ _id: id }, { $set: updates });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update video class." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const id = req.nextUrl.searchParams.get("id") ?? "";
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    await VideoClassModel.deleteOne({ _id: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete video class." },
      { status: 500 }
    );
  }
}
