import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { sendEnquiryNotificationEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import Vendor from "@/models/Vendor";
import VendorReview from "@/models/VendorReview";
import VendorRequirement from "@/models/VendorRequirement";
import { logError } from "@/lib/logger";

const reviewSchema = z.object({
  action: z.literal("review"),
  stars: z.coerce.number().int().min(1).max(5),
  name: z.string().trim().min(2).max(100),
  review: z.string().trim().min(5).max(1500),
});

const requirementSchema = z.object({
  action: z.literal("requirement"),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  mobile: z.string().trim().min(7).max(20),
  requirement: z.string().trim().min(5).max(2000),
});

const reactionSchema = z.object({
  action: z.enum(["like", "dislike", "view"]),
});

export async function POST(request, context) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `vendor_interact:${ip}`,
      limit: 20,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    const { slug } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body?.action) {
      return NextResponse.json({ error: "Action is required." }, { status: 400 });
    }

    await connectDB();
    const vendor = await Vendor.findOne({ slug, status: "active" });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found." }, { status: 404 });
    }

    if (body.action === "review") {
      const parsed = reviewSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid review." },
          { status: 400 }
        );
      }
      await VendorReview.create({
        vendorId: vendor._id,
        vendorLegacyId: vendor.legacyId || 0,
        stars: parsed.data.stars,
        name: parsed.data.name,
        review: parsed.data.review,
        status: "pending",
      });
      return NextResponse.json(
        { ok: true, message: "Thank you! Review submitted for approval." },
        { status: 201 }
      );
    }

    if (body.action === "requirement") {
      const parsed = requirementSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid requirement." },
          { status: 400 }
        );
      }
      await VendorRequirement.create({
        vendorId: vendor._id,
        vendorLegacyId: vendor.legacyId || 0,
        vendorName: vendor.businessName,
        name: parsed.data.name,
        email: parsed.data.email,
        mobile: parsed.data.mobile,
        requirement: parsed.data.requirement,
        status: "new",
      });

      sendEnquiryNotificationEmail({
        sourceType: `Vendor RFQ (${vendor.businessName})`,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.mobile,
        message: parsed.data.requirement,
      }).catch(() => {});

      return NextResponse.json(
        { ok: true, message: "Requirement sent! Our vendor team will respond shortly." },
        { status: 201 }
      );
    }

    const rx = reactionSchema.safeParse(body);
    if (!rx.success) {
      return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
    }

    const incField =
      rx.data.action === "like"
        ? { likesCount: 1 }
        : rx.data.action === "dislike"
          ? { dislikesCount: 1 }
          : { viewsCount: 1 };

    const updated = await Vendor.findByIdAndUpdate(
      vendor._id,
      { $inc: incField },
      { new: true }
    ).select("likesCount dislikesCount viewsCount");

    return NextResponse.json({ ok: true, counts: updated });
  } catch (error) {
    logError("public/vendors/interact/POST", error);
    return NextResponse.json(
      { error: "Unable to process request." },
      { status: 500 }
    );
  }
}
