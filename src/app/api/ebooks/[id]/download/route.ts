import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getVerifiedSessionUser } from "@/lib/auth";
import { isValidObjectId } from "@/lib/validators";
import { EbookModel } from "@/models/Ebook";
import { OrderModel } from "@/models/Order";
import { EBOOKS, MONTHLY_PDFS } from "@/data/mockContent";
import { getSignedPaidDownloadUrl } from "@/lib/cloudinaryDelete";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const conn = await connectToDatabase();

    // Fallback for preview mode when DB is not configured
    if (!conn || !isValidObjectId(id)) {
      const staticBook =
        EBOOKS.find((b) => b.id === id) ||
        MONTHLY_PDFS.find((m) => m.id === id);
      if (!staticBook) {
        return NextResponse.json({ error: "Not found." }, { status: 404 });
      }
      if ("isPaid" in staticBook && staticBook.isPaid) {
        return NextResponse.json(
          { error: "Payment required for this E-Book." },
          { status: 402 }
        );
      }
      return NextResponse.json({ pdfUrl: staticBook.pdfUrl || "/images/logo.png" });
    }

    const ebook = await EbookModel.findById(id).lean();
    if (!ebook || !ebook.published) {
      return NextResponse.json({ error: "E-Book not found." }, { status: 404 });
    }

    const isPaidItem = Boolean(ebook.isPaid) || Number(ebook.priceInr) > 0;
    if (isPaidItem) {
      const user = await getVerifiedSessionUser();
      if (!user) {
        return NextResponse.json(
          { error: "Please log in to download this paid E-Book." },
          { status: 401 }
        );
      }

      if (user.role !== "admin") {
        const paidOrder = await OrderModel.exists({
          userId: user.userId,
          ebookId: ebook._id,
          status: "paid",
        });
        if (!paidOrder) {
          return NextResponse.json(
            { error: "Purchase required before downloading." },
            { status: 403 }
          );
        }
      }

      if (
        ebook.filePublicId &&
        (ebook.fileDeliveryType === "authenticated" ||
          ebook.fileDeliveryType === "private")
      ) {
        const signedUrl = getSignedPaidDownloadUrl(
          ebook.filePublicId,
          ebook.fileResourceType || "raw",
          ebook.fileDeliveryType,
          300
        );
        if (signedUrl) {
          return NextResponse.json({ pdfUrl: signedUrl });
        }
      }
    }

    return NextResponse.json({ pdfUrl: ebook.pdfUrl });
  } catch {
    return NextResponse.json(
      { error: "Failed to authorize download." },
      { status: 500 }
    );
  }
}
