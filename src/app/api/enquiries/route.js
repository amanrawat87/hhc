import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { sendEnquiryNotificationEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { detectSpamSubmission, sanitizePlainText } from "@/lib/spamGuard";
import { isUploadFile, uploadFile } from "@/lib/upload";
import Enquiry from "@/models/Enquiry";
import GlobalSetting from "@/models/GlobalSetting";
import { logError } from "@/lib/logger";

const enquirySchema = z.object({
  sourceType: z.enum([
    "contact",
    "footer",
    "member_registration",
    "vendor_registration",
    "student_membership",
    "masterclass",
    "hhcrun",
    "digital_marketing_masterclass",
    "feedback",
    "career",
  ]),
  name: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Valid email address is required.").max(160),
  phone: z.string().trim().max(30).optional().default(""),
  company: z.string().trim().max(160).optional().default(""),
  designation: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().max(100).optional().default(""),
  state: z.string().trim().max(100).optional().default(""),
  subject: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().max(3000).optional().default(""),
  meta: z.record(z.string(), z.any()).optional().default({}),
  websiteTrap: z.string().optional().default(""), // Honeypot anti-spam field
  website: z.string().optional().default(""), // Alias honeypot field
  formStartedAt: z.union([z.number(), z.string()]).optional(),
});

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `enquiry:${ip}`,
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions. Please retry after ${rate.retryAfterSeconds}s.`,
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const contentType = request.headers.get("content-type") || "";
    let rawPayload = {};
    let attachmentUrl = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      for (const [key, val] of formData.entries()) {
        if (key === "attachment" || key === "resume") {
          if (isUploadFile(val)) {
            const uploaded = await uploadFile(val, "general", { allowPdf: true });
            attachmentUrl = uploaded.url;
          }
        } else if (key === "meta" && typeof val === "string") {
          try {
            rawPayload.meta = JSON.parse(val);
          } catch {
            rawPayload.meta = {};
          }
        } else {
          rawPayload[key] = String(val);
        }
      }
    } else {
      rawPayload = (await request.json().catch(() => null)) || {};
    }

    // Silent honeypot drop for bots
    if (rawPayload.websiteTrap || rawPayload.website) {
      return NextResponse.json(
        {
          ok: true,
          id: "accepted",
          message: "Thank you! Your submission has been received by Happy Hotelier Club.",
        },
        { status: 201 }
      );
    }

    const parsed = enquirySchema.safeParse(rawPayload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check all fields." },
        { status: 400 }
      );
    }

    const spam = detectSpamSubmission({
      identityFields: [
        parsed.data.name,
        parsed.data.company,
        parsed.data.designation,
        parsed.data.city,
        parsed.data.state,
        parsed.data.subject,
      ],
      bodyFields: [parsed.data.message],
      email: parsed.data.email,
      honeypot: parsed.data.websiteTrap || parsed.data.website,
      startedAt: parsed.data.formStartedAt,
    });

    if (spam.isSpam) {
      if (spam.silentDrop) {
        return NextResponse.json(
          {
            ok: true,
            id: "accepted",
            message: "Thank you! Your submission has been received by Happy Hotelier Club.",
          },
          { status: 201 }
        );
      }
      return NextResponse.json(
        { error: spam.reason || "Submission blocked by spam filter." },
        { status: 400 }
      );
    }

    await connectDB();
    const {
      websiteTrap: _,
      website: _w,
      formStartedAt: _started,
      ...docFields
    } = parsed.data;
    const sanitizedFields = {
      ...docFields,
      name: sanitizePlainText(docFields.name),
      company: sanitizePlainText(docFields.company),
      designation: sanitizePlainText(docFields.designation),
      city: sanitizePlainText(docFields.city),
      state: sanitizePlainText(docFields.state),
      subject: sanitizePlainText(docFields.subject),
      message: sanitizePlainText(docFields.message),
    };
    const created = await Enquiry.create({
      ...sanitizedFields,
      attachmentUrl,
      status: "new",
    });

    const setting = await GlobalSetting.findOne({ key: "default" })
      .select("enquiryNotifyEmail")
      .lean();

    sendEnquiryNotificationEmail({
      ...sanitizedFields,
      recipientOverride: setting?.enquiryNotifyEmail,
    }).catch(() => {});

    return NextResponse.json(
      {
        ok: true,
        id: created._id,
        message: "Thank you! Your submission has been received by Happy Hotelier Club.",
      },
      { status: 201 }
    );
  } catch (error) {
    logError("api/enquiries/POST", error);
    return NextResponse.json(
      { error: error?.message || "Failed to submit enquiry." },
      { status: 500 }
    );
  }
}
