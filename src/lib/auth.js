import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import AdminUser from "@/models/AdminUser";
import {
  extractTokenFromRequest,
  verifySessionToken,
} from "@/lib/session";

export async function requireAuth(request) {
  const token = extractTokenFromRequest(request);
  if (!token) {
    return {
      error: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  const verified = await verifySessionToken(token);
  if (!verified.valid) {
    return {
      error: NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401 }
      ),
    };
  }

  try {
    await connectDB();
  } catch (err) {
    return {
      error: NextResponse.json(
        { error: err.message || "Database unavailable" },
        { status: 503 }
      ),
    };
  }

  const user = await AdminUser.findById(verified.payload.sub).select(
    "-password"
  );

  if (!user || user.status !== "active") {
    return {
      error: NextResponse.json(
        { error: "Account not found or inactive" },
        { status: 401 }
      ),
    };
  }

  if ((verified.payload.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
    return {
      error: NextResponse.json(
        { error: "Session revoked. Please log in again." },
        { status: 401 }
      ),
    };
  }

  return { user };
}

export async function requirePermission(request, moduleKey) {
  const auth = await requireAuth(request);
  if (auth.error) return auth;

  const { user } = auth;
  if (user.role === "super_admin") {
    return auth;
  }

  const hasPerm =
    user.permissions instanceof Map
      ? user.permissions.get(moduleKey) === true
      : user.permissions?.[moduleKey] === true;

  if (!hasPerm) {
    return {
      error: NextResponse.json(
        { error: `Forbidden: missing '${moduleKey}' permission` },
        { status: 403 }
      ),
    };
  }

  return auth;
}

export async function requireSuperAdmin(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth;

  if (auth.user.role !== "super_admin") {
    return {
      error: NextResponse.json(
        { error: "Forbidden: super admin role required" },
        { status: 403 }
      ),
    };
  }

  return auth;
}
