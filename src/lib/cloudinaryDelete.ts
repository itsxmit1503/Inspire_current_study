import { v2 as cloudinary } from "cloudinary";

function configureCloudinary(): boolean {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return false;
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return true;
}

/**
 * Extract Cloudinary public_id from a secure_url when publicId wasn't stored.
 * Works for /raw/upload/v123/folder/file.pdf and /image/upload/v123/folder/file.png
 */
export function extractCloudinaryPublicId(url?: string): string | null {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    // Format: <cloud_name>/<resource_type>/<delivery_type>/[v<num>/]<public_id...>
    if (parts.length < 4) return null;
    let rest = parts.slice(3);
    if (rest[0] && /^v\d+$/.test(rest[0])) {
      rest = rest.slice(1);
    }
    const joined = rest.join("/");
    if (!joined) return null;
    // For images, Cloudinary public_id omits file extension; for raw, it includes it
    const resourceType = parts[1];
    if (resourceType === "image") {
      return joined.replace(/\.[^.]+$/, "");
    }
    return joined;
  } catch {
    return null;
  }
}

/**
 * Safely deletes an asset from Cloudinary with invalidate: true.
 * Wrapped in try/catch so missing or already-deleted assets never crash callers.
 */
export async function deleteCloudinaryAsset(
  publicId?: string | null,
  resourceType: "raw" | "image" = "raw",
  deliveryType: "upload" | "authenticated" | "private" = "upload"
): Promise<boolean> {
  if (!publicId || !configureCloudinary()) return false;
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type: deliveryType,
      invalidate: true,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates a short-lived signed Cloudinary URL (default 5 minutes) for paid
 * authenticated/private E-Books, PDFs, or PPTs.
 */
export function getSignedPaidDownloadUrl(
  publicId: string,
  resourceType: "raw" | "image" = "raw",
  deliveryType: "authenticated" | "private" = "authenticated",
  expiresInSeconds = 300
): string | null {
  if (!publicId || !configureCloudinary()) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;

  if (deliveryType === "private") {
    const extMatch = publicId.match(/\.([a-zA-Z0-9]+)$/);
    const format = extMatch ? extMatch[1] : "";
    return cloudinary.utils.private_download_url(publicId, format, {
      resource_type: resourceType,
      type: "private",
      expires_at: expiresAt,
    });
  }

  return cloudinary.url(publicId, {
    resource_type: resourceType,
    type: "authenticated",
    sign_url: true,
    secure: true,
    expires_at: expiresAt,
  });
}
