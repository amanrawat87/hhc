import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { escapeRegex, sanitizeHtml } from "@/lib/sanitize";
import { slugify } from "@/lib/utils";
import Vendor from "@/models/Vendor";
import { logError } from "@/lib/logger";

const vendorSchema = z.object({
  businessName: z.string().trim().min(1, "Business name is required"),
  slug: z.string().trim().optional(),
  ownerName: z.string().trim().optional().default(""),
  businessCategory: z.string().trim().optional().default(""),
  vendorTier: z.enum(["Star", "Preferred", "Listed"]).optional().default("Listed"),
  subcategoryName: z.string().trim().optional().default(""),
  subcategorySlug: z.string().trim().optional().default(""),
  email: z.string().trim().optional().default(""),
  phone: z.string().trim().optional().default(""),
  whatsapp: z.string().trim().optional().default(""),
  websiteUrl: z.string().trim().optional().default(""),
  address: z.string().trim().optional().default(""),
  cityName: z.string().trim().optional().default(""),
  stateName: z.string().trim().optional().default(""),
  country: z.string().trim().optional().default("India"),
  zipcode: z.string().trim().optional().default(""),
  logo: z.string().trim().optional().default(""),
  coverImage: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  founder: z
    .object({
      name: z.string().optional().default(""),
      phone: z.string().optional().default(""),
      email: z.string().optional().default(""),
      designation: z.string().optional().default(""),
    })
    .optional(),
  contactPerson: z
    .object({
      name: z.string().optional().default(""),
      phone: z.string().optional().default(""),
      email: z.string().optional().default(""),
      designation: z.string().optional().default(""),
      image: z.string().optional().default(""),
    })
    .optional(),
  about: z
    .object({
      title: z.string().optional().default(""),
      text: z.string().optional().default(""),
      image: z.string().optional().default(""),
    })
    .optional(),
  banners: z
    .array(
      z.object({
        image: z.string().trim().min(1),
        position: z.coerce.number().optional().default(0),
        status: z.enum(["active", "inactive"]).optional().default("active"),
      })
    )
    .optional(),
  products: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        price: z.string().optional().default(""),
        quantity: z.string().optional().default(""),
        delivery: z.string().optional().default(""),
        image: z.string().optional().default(""),
        description: z.string().optional().default(""),
        status: z.enum(["active", "inactive"]).optional().default("active"),
      })
    )
    .optional(),
  videoUrls: z.array(z.string().trim()).optional(),
  mapEmbedUrl: z.string().trim().optional().default(""),
  verified: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).optional().default(99),
  status: z.enum(["active", "inactive"]).optional().default("active"),
});

function sanitizeVendorPayload(data) {
  const next = { ...data };
  if (next.about?.text) {
    next.about = { ...next.about, text: sanitizeHtml(next.about.text) };
  }
  if (Array.isArray(next.products)) {
    next.products = next.products.map((p) => ({
      ...p,
      description: p.description ? sanitizeHtml(p.description) : "",
    }));
  }
  if (next.slug || next.businessName) {
    next.slug = slugify(next.slug || next.businessName);
  }
  return next;
}

export async function GET(request) {
  const auth = await requirePermission(request, "vendors");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const tier = (searchParams.get("tier") || "").trim();
    const status = (searchParams.get("status") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));

    const filter = {};
    if (tier && tier !== "all") filter.vendorTier = tier;
    if (status && status !== "all") filter.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { businessName: rx },
        { ownerName: rx },
        { subcategoryName: rx },
        { cityName: rx },
        { email: rx },
      ];
    }

    const total = await Vendor.countDocuments(filter);
    const items = await Vendor.find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logError("cms/vendors/GET", error);
    return NextResponse.json({ error: "Failed to fetch vendors." }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await requirePermission(request, "vendors");
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const parsed = vendorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    await connectDB();
    const doc = sanitizeVendorPayload(parsed.data);
    if (doc.slug) {
      const exists = await Vendor.exists({ slug: doc.slug });
      if (exists) doc.slug = `${doc.slug}-${Date.now().toString().slice(-4)}`;
    }
    const created = await Vendor.create(doc);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    logError("cms/vendors/POST", error);
    return NextResponse.json({ error: "Failed to create vendor." }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = await requirePermission(request, "vendors");
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const id = body?._id || body?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Valid vendor _id required." }, { status: 400 });
    }

    const parsed = vendorSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    await connectDB();
    const doc = sanitizeVendorPayload(parsed.data);
    delete doc._id;
    delete doc.id;

    const updated = await Vendor.findByIdAndUpdate(
      id,
      { $set: doc },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return NextResponse.json({ error: "Vendor not found." }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (error) {
    logError("cms/vendors/PUT", error);
    return NextResponse.json({ error: "Failed to update vendor." }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = await requirePermission(request, "vendors");
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => ({}));
    const rawIds = Array.isArray(body?.ids)
      ? body.ids
      : body?._id || body?.id
        ? [body._id || body.id]
        : [];
    const validIds = rawIds.filter((id) => mongoose.isValidObjectId(id));
    if (!validIds.length) {
      return NextResponse.json({ error: "Valid vendor id(s) required." }, { status: 400 });
    }
    await connectDB();
    const res = await Vendor.deleteMany({ _id: { $in: validIds } });
    return NextResponse.json({ deletedCount: res.deletedCount || 0 });
  } catch (error) {
    logError("cms/vendors/DELETE", error);
    return NextResponse.json({ error: "Failed to delete vendor(s)." }, { status: 500 });
  }
}
