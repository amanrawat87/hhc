import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import AdminUser from "@/models/AdminUser";
import {
  AUTH_COOKIE_NAME,
  buildSessionCookieOptions,
  signSessionToken,
} from "@/lib/session";
import { logError } from "@/lib/logger";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  currentPassword: z.string().min(6).optional(),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters.")
    .max(128)
    .optional(),
});

export async function PUT(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  try {
    const body = await request.json().catch(() => null);
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update." },
        { status: 400 }
      );
    }

    const userDoc = await AdminUser.findById(auth.user._id).select("+password");
    if (!userDoc) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    let passwordRotated = false;
    if (parsed.data.name) {
      userDoc.name = parsed.data.name;
    }

    if (parsed.data.newPassword) {
      if (!parsed.data.currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to change your password." },
          { status: 400 }
        );
      }
      const matches = await bcrypt.compare(
        parsed.data.currentPassword,
        userDoc.password
      );
      if (!matches) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
      userDoc.password = await bcrypt.hash(parsed.data.newPassword, 12);
      userDoc.tokenVersion = (userDoc.tokenVersion ?? 0) + 1;
      passwordRotated = true;
    }

    await userDoc.save();

    const response = NextResponse.json({
      user: userDoc.toSafeJSON(),
      passwordRotated,
    });

    if (passwordRotated) {
      const token = await signSessionToken({
        sub: userDoc._id.toString(),
        role: userDoc.role,
        email: userDoc.email,
        name: userDoc.name,
        tokenVersion: userDoc.tokenVersion,
      });
      response.cookies.set(
        AUTH_COOKIE_NAME,
        token,
        buildSessionCookieOptions(undefined, request)
      );
    }

    return response;
  } catch (error) {
    logError("api/auth/profile", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
