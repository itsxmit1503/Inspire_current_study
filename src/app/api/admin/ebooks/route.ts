import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import { EbookInputSchema, isValidObjectId } from "@/lib/validators";
import { EbookModel } from "@/models/Ebook";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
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

    const created = await EbookModel.create({
      ...parsed.data,
      priceInr: parsed.data.isPaid ? parsed.data.priceInr : 0,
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

    await EbookModel.deleteOne({ _id: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete E-Book." },
      { status: 500 }
    );
  }
}
