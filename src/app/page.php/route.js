import { NextResponse } from "next/server";
import { LEGACY_CMS_CATEGORY_SLUGS } from "@/lib/legacyRedirects";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const cid = (searchParams.get("cid") || searchParams.get("id") || "").trim();
  const slug = LEGACY_CMS_CATEGORY_SLUGS[cid];
  const dest = slug ? `/${slug}` : "/about-us";
  return NextResponse.redirect(new URL(dest, request.url), 301);
}
