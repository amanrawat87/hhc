import { SignJWT, jwtVerify } from "jose";

export const AUTH_COOKIE_NAME = "hhc_admin_token";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const encoder = new TextEncoder();

export function getJwtSecretKey() {
  const secret = (process.env.JWT_SECRET || process.env.AUTH_SECRET || "").trim();
  if (
    !secret ||
    secret.includes("replace_with") ||
    secret.length < 32
  ) {
    throw new Error(
      "JWT_SECRET is missing or insecure (minimum 32 characters required in .env.local)."
    );
  }
  return encoder.encode(secret);
}

export async function signSessionToken(payload) {
  const secretKey = getJwtSecretKey();
  return new SignJWT({
    role: payload.role,
    email: payload.email,
    name: payload.name,
    tokenVersion: payload.tokenVersion ?? 0,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(payload.sub))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey);
}

export async function verifySessionToken(token) {
  if (!token || typeof token !== "string") {
    return { valid: false, error: "Missing session token" };
  }
  try {
    const secretKey = getJwtSecretKey();
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    if (!payload?.sub) {
      return { valid: false, error: "Invalid session subject" };
    }
    return { valid: true, payload };
  } catch (error) {
    return { valid: false, error: error?.message || "Invalid session token" };
  }
}

export function extractTokenFromRequest(request) {
  const cookieToken = request.cookies?.get?.(AUTH_COOKIE_NAME)?.value;
  if (cookieToken) return cookieToken;

  const authHeader = request.headers?.get?.("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function buildSessionCookieOptions(
  maxAge = SESSION_TTL_SECONDS,
  request = null
) {
  const proto = request?.headers?.get?.("x-forwarded-proto") || "";
  const url = request?.url || "";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  const isSecure =
    proto.includes("https") ||
    url.startsWith("https://") ||
    siteUrl.startsWith("https://");

  return {
    httpOnly: true,
    secure: Boolean(isSecure),
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}
