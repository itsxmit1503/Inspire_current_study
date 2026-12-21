import { Resend } from "resend";

const FROM_ADDRESS = process.env.EMAIL_FROM || "onboarding@resend.dev";

export async function sendOtpEmail(
  toEmail: string,
  otpCode: string,
  recipientName: string
): Promise<{ sent: boolean; previewOnly?: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DEV OTP] ${toEmail} -> ${otpCode}`);
      return { sent: true, previewOnly: true };
    }
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: `Inspire Current Study <${FROM_ADDRESS}>`,
    to: [toEmail],
    subject: "Your Inspire Current Study Verification OTP",
    text: `Hello ${recipientName},\n\nYour 6-digit verification OTP is: ${otpCode}\nThis code expires in 10 minutes.\n\nIf you did not request this, please ignore this email.\n— Inspire Current Study`,
  });

  return { sent: true };
}

export async function sendContactNotification(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ sent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const adminEmail =
    process.env.ADMIN_SEED_EMAIL || "Inspirecurrentstudy01@gmail.com";

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      return { sent: true };
    }
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: `Inspire Current Study <${FROM_ADDRESS}>`,
    to: [adminEmail],
    replyTo: params.email,
    subject: `[Contact] ${params.subject}`,
    text: `From: ${params.name} (${params.email})\n\n${params.message}`,
  });

  return { sent: true };
}
