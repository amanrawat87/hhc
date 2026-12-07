import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import Vendor from "@/models/Vendor";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const vtoken = (searchParams.get("vtoken") || "").trim();

  if (vtoken && isDatabaseConfigured()) {
    try {
      await connectDB();
      const vendor = await Vendor.findOne({ legacyToken: vtoken })
        .select("slug")
        .lean();
      if (vendor?.slug) {
        return NextResponse.redirect(
          new URL(`/vendors/${vendor.slug}`, request.url),
          301
        );
      }
    } catch {}
  }

  return NextResponse.redirect(new URL("/vendors", request.url), 301);
}
