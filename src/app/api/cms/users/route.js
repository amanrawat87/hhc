import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import AdminUser, { ADMIN_MODULES } from "@/models/AdminUser";
import { logError } from "@/lib/logger";

const createSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(10, "Password must be at least 10 characters."),
  role: z.enum(["super_admin", "admin", "editor"]).default("editor"),
  status: z.enum(["active", "inactive"]).default("active"),
  permissions: z.record(z.string(), z.boolean()).optional().default({}),
});

const updateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional(),
  password: z.string().min(10).optional(),
  role: z.enum(["super_admin", "admin", "editor"]).optional(),
  status: z.enum(["active", "inactive"]).optional(),
  permissions: z.record(z.string(), z.boolean()).optional(),
});

export async function GET(request) {
  const auth = await requireSuperAdmin(request);
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const users = await AdminUser.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ items: users, modules: ADMIN_MODULES });
  } catch (error) {
    logError("cms/users/GET", error);
    return NextResponse.json({ error: "Failed to load admin users." }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await requireSuperAdmin(request);
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid user payload." },
        { status: 400 }
      );
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase();
    const exists = await AdminUser.exists({ email });
    if (exists) {
      return NextResponse.json(
        { error: "An administrator with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const created = await AdminUser.create({
      name: parsed.data.name,
      email,
      password: passwordHash,
      role: parsed.data.role,
      status: parsed.data.status,
      permissions: parsed.data.permissions,
    });

    return NextResponse.json({ item: created.toSafeJSON() }, { status: 201 });
  } catch (error) {
    logError("cms/users/POST", error);
    return NextResponse.json({ error: "Failed to create admin user." }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = await requireSuperAdmin(request);
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const id = body?._id || body?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Valid user _id required." }, { status: 400 });
    }

    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    if (
      String(id) === String(auth.user._id) &&
      ((parsed.data.role && parsed.data.role !== "super_admin") ||
        parsed.data.status === "inactive")
    ) {
      return NextResponse.json(
        { error: "You cannot demote or deactivate your own account." },
        { status: 400 }
      );
    }

    await connectDB();
    const doc = await AdminUser.findById(id).select("+password");
    if (!doc) {
      return NextResponse.json({ error: "Admin user not found." }, { status: 404 });
    }

    if (parsed.data.name) doc.name = parsed.data.name;
    if (parsed.data.email) doc.email = parsed.data.email.toLowerCase();
    if (parsed.data.role) {
      doc.role = parsed.data.role;
      doc.tokenVersion = (doc.tokenVersion ?? 0) + 1;
    }
    if (parsed.data.status) {
      doc.status = parsed.data.status;
      doc.tokenVersion = (doc.tokenVersion ?? 0) + 1;
    }
    if (parsed.data.permissions) {
      doc.permissions = parsed.data.permissions;
    }
    if (parsed.data.password) {
      doc.password = await bcrypt.hash(parsed.data.password, 12);
      doc.tokenVersion = (doc.tokenVersion ?? 0) + 1;
    }

    await doc.save();
    return NextResponse.json({ item: doc.toSafeJSON() });
  } catch (error) {
    logError("cms/users/PUT", error);
    return NextResponse.json({ error: "Failed to update admin user." }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = await requireSuperAdmin(request);
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => ({}));
    const id = body?._id || body?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Valid user _id required." }, { status: 400 });
    }
    if (String(id) === String(auth.user._id)) {
      return NextResponse.json(
        { error: "You cannot delete your own account." },
        { status: 400 }
      );
    }

    await connectDB();
    const res = await AdminUser.deleteOne({ _id: id });
    return NextResponse.json({ deletedCount: res.deletedCount || 0 });
  } catch (error) {
    logError("cms/users/DELETE", error);
    return NextResponse.json({ error: "Failed to delete admin user." }, { status: 500 });
  }
}
