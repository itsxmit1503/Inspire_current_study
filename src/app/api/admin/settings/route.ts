import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/auth";
import { SiteSettingsInputSchema } from "@/lib/validators";
import { SiteSettingsModel } from "@/models/SiteSettings";

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = SiteSettingsInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid site settings payload." },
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

    const updated = await SiteSettingsModel.findOneAndUpdate(
      { key: "default" },
      {
        $set: {
          ...parsed.data,
          instagramUrl: parsed.data.instagramUrl || "",
          whatsappChannelUrl: parsed.data.whatsappChannelUrl || "",
          upiId: parsed.data.upiId || "",
          upiQrUrl: parsed.data.upiQrUrl || "",
          tickerHeadlines:
            parsed.data.tickerItems && parsed.data.tickerItems.length > 0
              ? parsed.data.tickerItems
                  .filter((t) => t.enabled)
                  .map((t) => t.text)
              : parsed.data.tickerHeadlines || [],
        },
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({ ok: true, settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update site settings." },
      { status: 500 }
    );
  }
}
