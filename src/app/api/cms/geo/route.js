import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { GeoCity, GeoState } from "@/models/GeoLocation";
import { logError } from "@/lib/logger";

export async function GET(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const stateLegacyId = Number(searchParams.get("stateLegacyId") || 0);
    const countryLegacyId = Number(searchParams.get("countryLegacyId") || 101); // 101 = India in standard dataset

    if (stateLegacyId) {
      const cities = await GeoCity.find({ stateLegacyId })
        .select("legacyId name stateLegacyId")
        .sort({ name: 1 })
        .lean();
      return NextResponse.json({ cities });
    }

    const states = await GeoState.find({ countryLegacyId })
      .select("legacyId name countryLegacyId")
      .sort({ name: 1 })
      .lean();
    return NextResponse.json({ states });
  } catch (error) {
    logError("cms/geo/GET", error);
    return NextResponse.json({ error: "Failed to load geo locations." }, { status: 500 });
  }
}
