import { NextResponse } from "next/server";
import { LEGACY_VENDOR_TYPE_MAP } from "@/lib/legacyRedirects";

export async function GET(request, context) {
  const params = await context.params;
  const { searchParams } = new URL(request.url);
  const rawType = (
    params?.slug?.[0] ||
    searchParams.get("type") ||
    ""
  ).toLowerCase();

  const mappedTier = LEGACY_VENDOR_TYPE_MAP[rawType];
  const dest = mappedTier
    ? `/vendors?tier=${encodeURIComponent(mappedTier)}`
    : "/vendors";

  return NextResponse.redirect(new URL(dest, request.url), 301);
}
