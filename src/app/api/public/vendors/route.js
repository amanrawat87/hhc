import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { escapeRegex } from "@/lib/sanitize";
import Vendor from "@/models/Vendor";
import VendorSubcategory from "@/models/VendorSubcategory";
import { logError } from "@/lib/logger";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const tier = (searchParams.get("tier") || "").trim();
    const subcategory = (searchParams.get("subcategory") || "").trim();
    const city = (searchParams.get("city") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 18)));

    const filter = { status: "active" };
    if (tier && tier !== "all") {
      filter.vendorTier = new RegExp(`^${escapeRegex(tier)}$`, "i");
    }
    if (subcategory && subcategory !== "all") {
      filter.$or = [
        { subcategorySlug: subcategory },
        { subcategoryName: new RegExp(`^${escapeRegex(subcategory)}$`, "i") },
      ];
    }
    if (city && city !== "all") {
      filter.cityName = new RegExp(`^${escapeRegex(city)}$`, "i");
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      const searchOr = [
        { businessName: rx },
        { subcategoryName: rx },
        { businessCategory: rx },
        { cityName: rx },
        { description: rx },
      ];
      filter.$and = [...(filter.$and || []), { $or: searchOr }];
    }

    const [total, items, subcategories, cities] = await Promise.all([
      Vendor.countDocuments(filter),
      Vendor.find(filter)
        .sort({ verified: -1, sortOrder: 1, businessName: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select(
          "slug businessName vendorTier subcategoryName subcategorySlug cityName stateName logo coverImage description verified likesCount viewsCount"
        )
        .lean(),
      VendorSubcategory.find({ status: "active" }).sort({ sort: 1 }).lean(),
      Vendor.distinct("cityName", { status: "active", cityName: { $nin: ["", null] } }),
    ]);

    return NextResponse.json({
      items,
      subcategories,
      cities: cities.sort(),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logError("public/vendors/GET", error);
    return NextResponse.json({ error: "Failed to load vendors." }, { status: 500 });
  }
}
