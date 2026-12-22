import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import {
  CommunityPostInputSchema,
  CommunityPostUpdateSchema,
  isValidObjectId,
} from "@/lib/validators";
import { CommunityPostModel } from "@/models/CommunityPost";
import {
  deleteCloudinaryAsset,
  extractCloudinaryPublicId,
} from "@/lib/cloudinaryDelete";

const PatchPostSchema = z
  .object({
    id: z.string().trim().min(1),
    status: z.enum(["Published", "Scheduled", "Archived"]),
  })
  .strict();

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = CommunityPostInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid community post data." },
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

    const created = await CommunityPostModel.create({
      category: parsed.data.category,
      captionHi: parsed.data.captionHi,
      captionEn: parsed.data.captionEn,
      images: parsed.data.images,
      imagePublicIds: parsed.data.imagePublicIds || [],
      status: parsed.data.status,
      scheduledAt: parsed.data.scheduledAt
        ? new Date(parsed.data.scheduledAt)
        : undefined,
    });

    return NextResponse.json(
      { ok: true, id: String(created._id) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create community post." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsedFull = CommunityPostUpdateSchema.safeParse(body);
    if (parsedFull.success) {
      const conn = await connectToDatabase();
      if (!conn) {
        return NextResponse.json(
          { error: "Database unavailable." },
          { status: 503 }
        );
      }
      const { id, ...updates } = parsedFull.data;
      if (updates.images) {
        const existing = await CommunityPostModel.findById(id).lean();
        if (existing) {
          const nextImages = new Set(updates.images);
          for (let i = 0; i < (existing.images || []).length; i++) {
            const oldUrl = existing.images[i];
            if (oldUrl && !nextImages.has(oldUrl)) {
              const oldPid =
                existing.imagePublicIds?.[i] ||
                extractCloudinaryPublicId(oldUrl);
              await deleteCloudinaryAsset(oldPid, "image", "upload");
            }
          }
        }
      }
      await CommunityPostModel.updateOne({ _id: id }, { $set: updates });
      return NextResponse.json({ ok: true });
    }

    const parsed = PatchPostSchema.safeParse(body);
    if (!parsed.success || !isValidObjectId(parsed.data.id)) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    await CommunityPostModel.updateOne(
      { _id: parsed.data.id },
      { $set: { status: parsed.data.status } }
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update community post." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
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

    const existing = await CommunityPostModel.findById(id).lean();
    if (existing) {
      for (let i = 0; i < (existing.images || []).length; i++) {
        const pid =
          existing.imagePublicIds?.[i] ||
          extractCloudinaryPublicId(existing.images[i]);
        await deleteCloudinaryAsset(pid, "image", "upload");
      }
    }

    await CommunityPostModel.deleteOne({ _id: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete community post." },
      { status: 500 }
    );
  }
}
