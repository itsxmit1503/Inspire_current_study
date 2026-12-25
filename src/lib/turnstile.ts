export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  // Fail closed in production if TURNSTILE_SECRET_KEY is not configured; allow local dev bypass only
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[turnstile] TURNSTILE_SECRET_KEY is not configured in production."
      );
      return false;
    }
    return true;
  }

  if (!token) {
    console.warn("[turnstile] Missing turnstile token from client.");
    return false;
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", token);
    if (remoteIp && remoteIp !== "unknown") {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: formData,
      }
    );

    if (!res.ok) {
      console.warn("[turnstile] siteverify HTTP error:", res.status);
      return false;
    }

    const data = (await res.json()) as {
      success?: boolean;
      "error-codes"?: string[];
      hostname?: string;
    };

    if (!data.success) {
      console.warn("[turnstile] Verification rejected:", {
        errorCodes: data["error-codes"] || [],
        hostname: data.hostname || "unknown",
      });
      return false;
    }

    return true;
  } catch (err) {
    console.warn(
      "[turnstile] Verification request error:",
      err instanceof Error ? err.message : "unknown"
    );
    return false;
  }
}
