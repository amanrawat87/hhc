import { Resend } from "resend";
import { logError, logInfo } from "@/lib/logger";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEnquiryNotificationEmail({
  sourceType,
  name,
  email,
  phone,
  company,
  city,
  message,
  recipientOverride,
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail =
    recipientOverride?.trim() || process.env.ENQUIRY_NOTIFY_EMAIL?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "noreply@happyhotelierclub.com";

  if (!apiKey || !toEmail || toEmail.includes("example.com")) {
    logInfo("email", "Resend not configured; skipping enquiry email notification");
    return { sent: false, skipped: true };
  }

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email || undefined,
      subject: `[HHC Enquiry - ${String(sourceType || "contact").toUpperCase()}] ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e6ddd5; border-radius: 12px;">
          <h2 style="color: #2491e4; margin-top: 0;">New Happy Hotelier Club Enquiry</h2>
          <p><strong>Type:</strong> ${escapeHtml(sourceType)}</p>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || "—")}</p>
          <p><strong>Company:</strong> ${escapeHtml(company || "—")}</p>
          <p><strong>City:</strong> ${escapeHtml(city || "—")}</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 16px 0;" />
          <p><strong>Message / Details:</strong></p>
          <p style="white-space: pre-wrap;">${escapeHtml(message || "—")}</p>
        </div>
      `,
    });
    return { sent: true, id: result?.data?.id || null };
  } catch (error) {
    logError("email/sendEnquiryNotificationEmail", error);
    return { sent: false, error: error?.message || "Email send failed" };
  }
}
