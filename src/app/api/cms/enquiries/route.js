import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { escapeRegex } from "@/lib/sanitize";
import Enquiry from "@/models/Enquiry";
import { logError } from "@/lib/logger";

const updateSchema = z.object({
  status: z.enum(["new", "contacted", "resolved", "archived"]).optional(),
  adminNotes: z.string().max(2000).optional(),
});

export async function GET(request) {
  const auth = await requirePermission(request, "enquiries");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const status = (searchParams.get("status") || "").trim();
    const sourceType = (searchParams.get("sourceType") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));

    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (sourceType && sourceType !== "all") filter.sourceType = sourceType;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: rx },
        { email: rx },
        { phone: rx },
        { company: rx },
        { city: rx },
      ];
    }

    const total = await Enquiry.countDocuments(filter);
    const items = await Enquiry.find(filter)
      .sort({ createdAt: -1 })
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
    logError("cms/enquiries/GET", error);
    return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = await requirePermission(request, "enquiries");
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const id = body?._id || body?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Valid enquiry _id required." }, { status: 400 });
    }
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }

    await connectDB();
    const updated = await Enquiry.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true }
    );
    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (error) {
    logError("cms/enquiries/PUT", error);
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = await requirePermission(request, "enquiries");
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
      return NextResponse.json({ error: "Valid enquiry id(s) required." }, { status: 400 });
    }
    await connectDB();
    const res = await Enquiry.deleteMany({ _id: { $in: validIds } });
    return NextResponse.json({ deletedCount: res.deletedCount || 0 });
  } catch (error) {
    logError("cms/enquiries/DELETE", error);
    return NextResponse.json({ error: "Failed to delete enquiry." }, { status: 500 });
  }
}
