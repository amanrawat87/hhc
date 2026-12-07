import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, buildSessionCookieOptions } from "@/lib/session";

export async function POST(request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    AUTH_COOKIE_NAME,
    "",
    buildSessionCookieOptions(0, request)
  );
  return response;
}
