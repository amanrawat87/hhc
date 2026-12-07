import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { escapeRegex, sanitizeHtml } from "@/lib/sanitize";
import { slugify } from "@/lib/utils";
import { logError } from "@/lib/logger";

export async function handleCmsList(request, config) {
  const auth = await requirePermission(request, config.moduleKey);
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const status = (searchParams.get("status") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));

    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }
    if (category && category !== "all" && config.categoryField) {
      filter[config.categoryField] = category;
    }
    if (search && config.searchFields?.length) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = config.searchFields.map((field) => ({ [field]: regex }));
    }

    const total = await config.model.countDocuments(filter);
    const items = await config.model
      .find(filter)
      .sort(config.defaultSort || { sort: 1, createdAt: -1 })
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
    logError(`cms/list/${config.moduleKey}`, error);
    return NextResponse.json(
      { error: "Failed to fetch records." },
      { status: 500 }
    );
  }
}

function normalizePayload(data, config, isCreate) {
  const next = { ...data };
  for (const htmlField of config.htmlFields || []) {
    if (typeof next[htmlField] === "string") {
      next[htmlField] = sanitizeHtml(next[htmlField]);
    }
  }
  if (config.slugField && config.slugSourceField) {
    const rawSlug = next[config.slugField] || (isCreate ? next[config.slugSourceField] : "");
    if (rawSlug) {
      next[config.slugField] = slugify(rawSlug);
    }
  }
  if (config.transform) {
    return config.transform(next);
  }
  return next;
}

export async function handleCmsCreate(request, config) {
  const auth = await requirePermission(request, config.moduleKey);
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const parsed = config.createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    await connectDB();
    const docData = normalizePayload(parsed.data, config, true);

    if (config.slugField && docData[config.slugField]) {
      const exists = await config.model
        .exists({ [config.slugField]: docData[config.slugField] });
      if (exists) {
        docData[config.slugField] = `${docData[config.slugField]}-${Date.now().toString().slice(-4)}`;
      }
    }

    const created = await config.model.create(docData);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    logError(`cms/create/${config.moduleKey}`, error);
    return NextResponse.json(
      { error: error?.message || "Failed to create record." },
      { status: 500 }
    );
  }
}

export async function handleCmsUpdate(request, config) {
  const auth = await requirePermission(request, config.moduleKey);
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const id = body?._id || body?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Valid _id is required." }, { status: 400 });
    }

    const parsed = config.updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    await connectDB();
    const docData = normalizePayload(parsed.data, config, false);
    delete docData._id;
    delete docData.id;

    const updated = await config.model.findByIdAndUpdate(
      id,
      { $set: docData },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (error) {
    logError(`cms/update/${config.moduleKey}`, error);
    return NextResponse.json(
      { error: error?.message || "Failed to update record." },
      { status: 500 }
    );
  }
}

export async function handleCmsDelete(request, config) {
  const auth = await requirePermission(request, config.moduleKey);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const queryId = searchParams.get("id");
    const body = await request.json().catch(() => ({}));

    const rawIds = Array.isArray(body?.ids)
      ? body.ids
      : body?.id || body?._id || queryId
        ? [body?.id || body?._id || queryId]
        : [];

    const validIds = rawIds.filter((id) => mongoose.isValidObjectId(id));
    if (!validIds.length) {
      return NextResponse.json(
        { error: "At least one valid id is required." },
        { status: 400 }
      );
    }

    await connectDB();
    const res = await config.model.deleteMany({ _id: { $in: validIds } });
    return NextResponse.json({ deletedCount: res.deletedCount || 0 });
  } catch (error) {
    logError(`cms/delete/${config.moduleKey}`, error);
    return NextResponse.json(
      { error: "Failed to delete record(s)." },
      { status: 500 }
    );
  }
}
