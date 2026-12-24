import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import {
  isValidObjectId,
  TestSeriesInputSchema,
  TestSeriesUpdateSchema,
} from "@/lib/validators";
import { TestSeriesModel } from "@/models/TestSeries";

export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const items = await TestSeriesModel.find()
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      testSeries: items.map((t) => ({
        ...t,
        id: String(t._id),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load test series." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = TestSeriesInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid test series payload." },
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

    const created = await TestSeriesModel.create(parsed.data);
    return NextResponse.json(
      { ok: true, id: String(created._id) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create test series." },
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
    const parsed = TestSeriesUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid test series update payload." },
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
    await TestSeriesModel.updateOne({ _id: id }, { $set: updates });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update test series." },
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

    await TestSeriesModel.deleteOne({ _id: id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete test series." },
      { status: 500 }
    );
  }
}
