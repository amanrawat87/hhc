import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import AdminUser from "@/models/AdminUser";
import {
  AUTH_COOKIE_NAME,
  buildSessionCookieOptions,
  signSessionToken,
} from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { logError } from "@/lib/logger";

const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required."),
  password: z.string().min(6, "Password is required."),
});

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit({
      key: `login:ip:${ip}`,
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Retry in ${ipLimit.retryAfterSeconds}s.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials format." },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database is not configured yet. Copy .env.example to .env.local, configure MONGO_URI & JWT_SECRET, and run npm run seed:admin.",
        },
        { status: 503 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const accountLimit = checkRateLimit({
      key: `login:email:${email}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!accountLimit.allowed) {
      return NextResponse.json(
        {
          error: `Account temporarily locked due to repeated failures. Retry in ${accountLimit.retryAfterSeconds}s.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(accountLimit.retryAfterSeconds) },
        }
      );
    }

    await connectDB();
    const user = await AdminUser.findOne({ email }).select("+password");

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.status !== "active") {
      return NextResponse.json(
        { error: "This administrator account is disabled." },
        { status: 403 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      user.password
    );
    if (!passwordMatches) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = await signSessionToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
      tokenVersion: user.tokenVersion ?? 0,
    });

    const response = NextResponse.json({
      user: user.toSafeJSON(),
    });
    response.cookies.set(
      AUTH_COOKIE_NAME,
      token,
      buildSessionCookieOptions(undefined, request)
    );
    return response;
  } catch (error) {
    logError("api/auth/login", error);
    return NextResponse.json(
      { error: "Unable to complete login." },
      { status: 500 }
    );
  }
}
