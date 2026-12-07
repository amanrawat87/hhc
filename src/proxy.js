import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifySessionToken } from "@/lib/session";

const PUBLIC_EXACT_ROUTES = new Map([
  ["GET", new Set(["/api/health", "/api/system/health"])],
  [
    "POST",
    new Set([
      "/api/auth/login",
      "/api/auth/logout",
      "/api/enquiries",
      "/api/analytics/track",
      "/api/payments/create-order",
      "/api/payments/verify",
      "/api/payments/webhook",
    ]),
  ],
]);

function isPublicApiRequest(method, pathname) {
  const normalizedMethod = method.toUpperCase();
  if (PUBLIC_EXACT_ROUTES.get(normalizedMethod)?.has(pathname)) {
    return true;
  }
  if (
    pathname.startsWith("/api/public/") &&
    (normalizedMethod === "GET" || normalizedMethod === "POST")
  ) {
    return true;
  }
  return false;
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (pathname.startsWith("/dashboard")) {
    const check = await verifySessionToken(token);
    if (!check.valid) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (pathname === "/login") {
    const check = await verifySessionToken(token);
    if (check.valid) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    if (isPublicApiRequest(request.method, pathname)) {
      return NextResponse.next();
    }

    const authHeader = request.headers.get("authorization") || "";
    const bearer = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;
    const check = await verifySessionToken(token || bearer);

    if (!check.valid) {
      return NextResponse.json(
        { error: "Unauthorized: valid admin session required" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/api/:path*"],
};
