import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import {
  EbookInputSchema,
  EbookUpdateSchema,
  isValidObjectId,
} from "@/lib/validators";
import { EbookModel } from "@/models/Ebook";
import {
  deleteCloudinaryAsset,
  extractCloudinaryPublicId,
} from "@/lib/cloudinaryDelete";

const PatchPricingSchema = z
  .object({
    id: z.string().trim().min(1),
    isPaid: z.boolean(),
    priceInr: z.coerce.number().min(0).max(50000),
  })
  .strict();

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = EbookInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid E-Book data." },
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

    const dupQuery: Record<string, unknown>[] = [];
    if (parsed.data.titleEn) {
      dupQuery.push({
        titleEn: new RegExp(
          `^${parsed.data.titleEn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i"
        ),
      });
    }
    if (parsed.data.pdfUrl) {
      dupQuery.push({ pdfUrl: parsed.data.pdfUrl });
    }
    if (dupQuery.length > 0) {
      const existing = await EbookModel.findOne({ $or: dupQuery }).lean();
      if (existing) {
        return NextResponse.json(
          { error: "An E-Book/PDF with this title or file already exists." },
          { status: 409 }
        );
      }
    }

    const effectiveIsPaid =
      parsed.data.isPaid || Number(parsed.data.priceInr) > 0;
    const created = await EbookModel.create({
      ...parsed.data,
      isPaid: effectiveIsPaid,
      priceInr: effectiveIsPaid ? parsed.data.priceInr : 0,
      coverImageUrl: parsed.data.coverImageUrl || undefined,
    });

    return NextResponse.json(
      { ok: true, id: String(created._id) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create E-Book." },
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
    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const parsedFull = EbookUpdateSchema.safeParse(body);
    if (parsedFull.success) {
      const { id, ...updates } = parsedFull.data;
      if (updates.isPaid === false) {
        updates.priceInr = 0;
      }

      const existing = await EbookModel.findById(id).lean();
      if (existing) {
        if (
          updates.pdfUrl &&
          existing.pdfUrl &&
          updates.pdfUrl !== existing.pdfUrl
        ) {
          const oldFileId =
            existing.filePublicId || extractCloudinaryPublicId(existing.pdfUrl);
          await deleteCloudinaryAsset(
            oldFileId,
            existing.fileResourceType || "raw",
            existing.fileDeliveryType || "upload"
          );
        }
        if (
          updates.coverImageUrl !== undefined &&
          existing.coverImageUrl &&
          updates.coverImageUrl !== existing.coverImageUrl
        ) {
          const oldCoverId =
            existing.coverPublicId ||
            extractCloudinaryPublicId(existing.coverImageUrl);
          await deleteCloudinaryAsset(oldCoverId, "image", "upload");
        }
      }

      await EbookModel.updateOne({ _id: id }, { $set: updates });
      return NextResponse.json({ ok: true });
    }

    const parsed = PatchPricingSchema.safeParse(body);
    if (!parsed.success || !isValidObjectId(parsed.data.id)) {
      return NextResponse.json(
        { error: "Invalid pricing payload." },
        { status: 400 }
      );
    }

    await EbookModel.updateOne(
      { _id: parsed.data.id },
      {
        $set: {
          isPaid: parsed.data.isPaid,
          priceInr: parsed.data.isPaid ? parsed.data.priceInr : 0,
        },
      }
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update pricing." },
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

    const existing = await EbookModel.findById(id).lean();
    if (existing) {
      const fileId =
        existing.filePublicId || extractCloudinaryPublicId(existing.pdfUrl);
      await deleteCloudinaryAsset(
        fileId,
        existing.fileResourceType || "raw",
        existing.fileDeliveryType || "upload"
      );

      const coverId =
        existing.coverPublicId ||
        extractCloudinaryPublicId(existing.coverImageUrl);
      await deleteCloudinaryAsset(coverId, "image", "upload");
    }

    await EbookModel.deleteOne({ _id: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete E-Book." },
      { status: 500 }
    );
  }
}
