import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import {
  ArticleInputSchema,
  ArticleUpdateSchema,
  isValidObjectId,
} from "@/lib/validators";
import { ArticleModel } from "@/models/Article";
import {
  deleteCloudinaryAsset,
  extractCloudinaryPublicId,
} from "@/lib/cloudinaryDelete";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = ArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid article fields." },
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

    const created = await ArticleModel.create(parsed.data);
    return NextResponse.json(
      { ok: true, id: String(created._id) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create article." },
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
    const parsed = ArticleUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid article update fields." },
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
    if (updates.imageUrl !== undefined) {
      const existing = await ArticleModel.findById(id).lean();
      if (
        existing &&
        existing.imageUrl &&
        updates.imageUrl !== existing.imageUrl
      ) {
        const oldCoverId =
          existing.coverPublicId ||
          extractCloudinaryPublicId(existing.imageUrl);
        await deleteCloudinaryAsset(oldCoverId, "image", "upload");
      }
    }
    await ArticleModel.updateOne({ _id: id }, { $set: updates });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update article." },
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

    const existing = await ArticleModel.findById(id).lean();
    if (existing) {
      const coverId =
        existing.coverPublicId ||
        extractCloudinaryPublicId(existing.imageUrl);
      await deleteCloudinaryAsset(coverId, "image", "upload");
    }

    await ArticleModel.deleteOne({ _id: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete article." },
      { status: 500 }
    );
  }
}
