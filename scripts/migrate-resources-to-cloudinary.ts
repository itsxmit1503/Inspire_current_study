/**
 * One-Time Idempotent Migration Script:
 * Migrates Free & Paid E-Books/PDFs/PPTs + Cover Thumbnails from
 * `public/resources/` & `public/thumbnails/` to Cloudinary.
 *
 * Usage:
 *   npx tsx scripts/migrate-resources-to-cloudinary.ts
 */

import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { EbookModel } from "../src/models/Ebook";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, "utf8").replace(/^\uFEFF/, "");
  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim().replace(/^export\s+/, "");
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }
  throw lastErr;
}

async function main() {
  loadEnvLocal();

  const mongoUri = process.env.MONGODB_URI;
  const cloudName =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const missing: string[] = [];
  if (!mongoUri) missing.push("MONGODB_URI");
  if (!cloudName) missing.push("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME");
  if (!apiKey) missing.push("CLOUDINARY_API_KEY");
  if (!apiSecret) missing.push("CLOUDINARY_API_SECRET");

  if (missing.length > 0 || !mongoUri || !cloudName || !apiKey || !apiSecret) {
    console.error("Missing required environment variable(s):", missing.join(", "));
    process.exit(1);
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  try {
    await cloudinary.api.ping();
  } catch (pingErr: unknown) {
    console.error("Cloudinary auth/ping failed:", JSON.stringify(pingErr));
    process.exit(1);
  }

  await mongoose.connect(mongoUri, { bufferCommands: false });
  const ebooks = await EbookModel.find().lean();

  const summary: {
    slug: string;
    isPaid: boolean;
    oldPath: string;
    newPublicId: string;
    status: string;
  }[] = [];

  for (const doc of ebooks) {
    const slug = doc.slug || String(doc._id);
    const updates: Record<string, unknown> = {};
    let newPublicId = doc.filePublicId || "";
    let status = "skipped (already migrated)";

    if (doc.pdfUrl && doc.pdfUrl.startsWith("/resources/")) {
      const localFile = path.join(process.cwd(), "public", doc.pdfUrl);
      if (!fs.existsSync(localFile)) {
        summary.push({
          slug,
          isPaid: Boolean(doc.isPaid),
          oldPath: doc.pdfUrl,
          newPublicId: "-",
          status: "missing local file",
        });
        continue;
      }

      let deliveryType: "upload" | "authenticated" | "private" = doc.isPaid
        ? "authenticated"
        : "upload";
      const folder = doc.isPaid ? "ics/ebooks/paid" : "ics/ebooks/free";
      const baseName = path.basename(localFile);

      try {
        let uploadRes;
        try {
          uploadRes = await withRetry(() =>
            cloudinary.uploader.upload(localFile, {
              resource_type: "raw",
              type: deliveryType,
              folder,
              public_id: baseName,
              overwrite: true,
              timeout: 120000,
            })
          );
        } catch (authErr: unknown) {
          const code = (authErr as { http_code?: number })?.http_code;
          if (doc.isPaid && code === 403) {
            deliveryType = "private";
            uploadRes = await withRetry(() =>
              cloudinary.uploader.upload(localFile, {
                resource_type: "raw",
                type: "private",
                folder,
                public_id: baseName,
                overwrite: true,
                timeout: 120000,
              })
            );
          } else {
            throw authErr;
          }
        }

        updates.pdfUrl = uploadRes.secure_url;
        updates.filePublicId = uploadRes.public_id;
        updates.fileResourceType = "raw";
        updates.fileDeliveryType = deliveryType;
        newPublicId = uploadRes.public_id;
        status = `migrated (${deliveryType})`;
      } catch (err: unknown) {
        console.error(`Upload error for ${slug}:`, err);
        const msg =
          (err as { message?: string })?.message ||
          JSON.stringify(err);
        summary.push({
          slug,
          isPaid: Boolean(doc.isPaid),
          oldPath: doc.pdfUrl,
          newPublicId: "-",
          status: `FAILED: ${msg}`,
        });
        continue;
      }
    }

    if (doc.coverImageUrl && doc.coverImageUrl.startsWith("/thumbnails/")) {
      const localCover = path.join(process.cwd(), "public", doc.coverImageUrl);
      if (fs.existsSync(localCover)) {
        try {
          const coverBase = path.basename(localCover, path.extname(localCover));
          const coverRes = await withRetry(() =>
            cloudinary.uploader.upload(localCover, {
              resource_type: "image",
              type: "upload",
              folder: "ics/thumbnails",
              public_id: coverBase,
              overwrite: true,
              timeout: 120000,
            })
          );
          updates.coverImageUrl = coverRes.secure_url;
          updates.coverPublicId = coverRes.public_id;
          if (status === "skipped (already migrated)") {
            status = "cover migrated";
          }
        } catch (coverErr: unknown) {
          const cMsg =
            (coverErr as { message?: string })?.message || "cover upload failed";
          status = `${status} (cover FAILED: ${cMsg})`;
        }
      }
    }

    if (Object.keys(updates).length > 0) {
      await EbookModel.updateOne({ _id: doc._id }, { $set: updates });
    }

    summary.push({
      slug,
      isPaid: Boolean(doc.isPaid),
      oldPath: doc.pdfUrl,
      newPublicId: newPublicId || "-",
      status,
    });
  }

  console.table(summary);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Migration failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
