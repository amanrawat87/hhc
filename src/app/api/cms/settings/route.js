import { NextResponse } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import GlobalSetting from "@/models/GlobalSetting";
import { logError } from "@/lib/logger";

const settingsSchema = z.object({
  siteTitle: z.string().trim().min(1),
  metaKeyword: z.string().optional().default(""),
  metaDescription: z.string().optional().default(""),
  logoUrl: z.string().optional().default(""),
  faviconUrl: z.string().optional().default(""),
  phone1: z.string().optional().default(""),
  phone2: z.string().optional().default(""),
  email1: z.string().optional().default(""),
  email2: z.string().optional().default(""),
  address: z.string().optional().default(""),
  aboutSummary: z.string().optional().default(""),
  mapEmbedUrl: z.string().optional().default(""),
  social: z
    .object({
      facebook: z.string().optional().default(""),
      instagram: z.string().optional().default(""),
      linkedin: z.string().optional().default(""),
      twitter: z.string().optional().default(""),
      youtube: z.string().optional().default(""),
      whatsapp: z.string().optional().default(""),
    })
    .optional(),
  announcement: z
    .object({
      enabled: z.boolean().optional().default(false),
      text: z.string().optional().default(""),
      link: z.string().optional().default(""),
    })
    .optional(),
  payments: z
    .object({
      razorpayEnabled: z.boolean().optional().default(true),
      currency: z.string().optional().default("INR"),
    })
    .optional(),
  enquiryNotifyEmail: z.string().optional().default(""),
});

export async function GET(request) {
  const auth = await requirePermission(request, "settings");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const setting = await GlobalSetting.findOne({ key: "default" }).lean();
    return NextResponse.json({
      item: setting || {
        key: "default",
        siteTitle: "Happy Hotelier Club",
        social: {},
        announcement: { enabled: false, text: "", link: "" },
        payments: { razorpayEnabled: true, currency: "INR" },
      },
    });
  } catch (error) {
    logError("cms/settings/GET", error);
    return NextResponse.json({ error: "Failed to load settings." }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = await requirePermission(request, "settings");
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings." },
        { status: 400 }
      );
    }
    await connectDB();
    const updated = await GlobalSetting.findOneAndUpdate(
      { key: "default" },
      { $set: { ...parsed.data, key: "default" } },
      { new: true, upsert: true }
    );
    return NextResponse.json({ item: updated });
  } catch (error) {
    logError("cms/settings/PUT", error);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
