import { Resend } from "resend";

function cleanEnvValue(value: string | undefined): string {
  return (value || "").trim().replace(/^["']|["']$/g, "").trim();
}

function getFromAddress(): string {
  const raw = cleanEnvValue(process.env.EMAIL_FROM);
  if (!raw) {
    return "Inspire Current Study <onboarding@resend.dev>";
  }
  return raw.includes("<") && raw.includes(">")
    ? raw
    : `Inspire Current Study <${raw}>`;
}

function getResendClient(): Resend | null {
  const apiKey = cleanEnvValue(process.env.RESEND_API_KEY);
  if (!apiKey) {
    return null;
  }
  return new Resend(apiKey);
}

export async function sendOtpEmail(
  toEmail: string,
  otpCode: string,
  recipientName: string
): Promise<{ sent: boolean; previewOnly?: boolean }> {
  const resend = getResendClient();
  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DEV OTP] ${toEmail} -> ${otpCode}`);
      return { sent: true, previewOnly: true };
    }
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const { data, error } = await resend.emails.send({
    from: getFromAddress(),
    to: [toEmail],
    subject: "Your Inspire Current Study Verification OTP",
    text: `Hello ${recipientName},\n\nYour 6-digit verification OTP is: ${otpCode}\nThis code expires in 10 minutes.\n\nIf you did not request this, please ignore this email.\n— Inspire Current Study`,
  });

  if (error || !data?.id) {
    console.error("[Resend sendOtpEmail Error]", error);
    throw new Error(error?.message || "Failed to send verification email.");
  }

  return { sent: true };
}

export async function sendPasswordResetEmail(
  toEmail: string,
  resetCode: string,
  recipientName: string
): Promise<{ sent: boolean; previewOnly?: boolean }> {
  const resend = getResendClient();
  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DEV RESET OTP] ${toEmail} -> ${resetCode}`);
      return { sent: true, previewOnly: true };
    }
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const { data, error } = await resend.emails.send({
    from: getFromAddress(),
    to: [toEmail],
    subject: "Password Reset Code — Inspire Current Study",
    text: `Hello ${recipientName},\n\nYour 6-digit password reset code is: ${resetCode}\nThis code expires in 10 minutes.\n\nIf you did not request a password reset, please ignore this email.\n— Inspire Current Study`,
  });

  if (error || !data?.id) {
    console.error("[Resend sendPasswordResetEmail Error]", error);
    throw new Error(error?.message || "Failed to send password reset email.");
  }

  return { sent: true };
}

export async function sendContactNotification(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ sent: boolean }> {
  const resend = getResendClient();
  const adminEmail =
    cleanEnvValue(process.env.ADMIN_ALERT_EMAIL) ||
    cleanEnvValue(process.env.ADMIN_SEED_EMAIL) ||
    "Inspirecurrentstudy01@gmail.com";

  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      return { sent: true };
    }
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const { data, error } = await resend.emails.send({
    from: getFromAddress(),
    to: [adminEmail],
    replyTo: params.email,
    subject: `[Contact] ${params.subject}`,
    text: `From: ${params.name} (${params.email})\n\n${params.message}`,
  });

  if (error || !data?.id) {
    console.error("[Resend sendContactNotification Error]", error);
    throw new Error(error?.message || "Failed to send contact notification.");
  }

  return { sent: true };
}

export async function sendAdminSecurityAlertEmail(params: {
  adminEmail: string;
  action: string;
  timestampIso?: string;
}): Promise<{ sent: boolean }> {
  const resend = getResendClient();
  const alertTo =
    cleanEnvValue(process.env.ADMIN_ALERT_EMAIL) ||
    cleanEnvValue(process.env.ADMIN_SEED_EMAIL) ||
    params.adminEmail;

  if (!resend || !alertTo) {
    return { sent: false };
  }

  const when = params.timestampIso || new Date().toISOString();
  const { data, error } = await resend.emails.send({
    from: getFromAddress(),
    to: [alertTo],
    subject: "Security Alert: Admin Password Changed — Inspire Current Study",
    text: `Security notification for Inspire Current Study Admin Console.\n\nAction: ${params.action}\nAccount: ${params.adminEmail}\nTime (UTC): ${when}\n\nIf you did not perform this action, immediately use "Logout all devices" in Admin Security & 2FA and rotate your credentials.`,
  });

  if (error || !data?.id) {
    console.error("[Resend sendAdminSecurityAlertEmail Error]", error);
    return { sent: false };
  }

  return { sent: true };
}
