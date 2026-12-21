import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { requireAdminSession } from "@/lib/auth";
import { UploadSignatureSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = UploadSignatureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid file type, folder, or size exceeds 50MB limit." },
        { status: 400 }
      );
    }

    const { mimeType, resourceType, folder } = parsed.data;
    if (mimeType === "application/pdf" && resourceType !== "raw") {
      return NextResponse.json(
        { error: "PDF files must use raw resourceType." },
        { status: 400 }
      );
    }
    if (mimeType.startsWith("image/") && resourceType !== "image") {
      return NextResponse.json(
        { error: "Image files must use image resourceType." },
        { status: 400 }
      );
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary credentials are not configured." },
        { status: 503 }
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const targetFolder = `inspire-current-study/${folder}`;
    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder: targetFolder,
      },
      apiSecret
    );

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      signature,
      folder: targetFolder,
      resourceType,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate upload signature." },
      { status: 500 }
    );
  }
}
