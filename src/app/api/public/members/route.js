import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { escapeRegex } from "@/lib/sanitize";
import Member from "@/models/Member";
import { logError } from "@/lib/logger";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const classification = (searchParams.get("classification") || "").trim();
    const propertyType = (searchParams.get("propertyType") || "").trim();
    const zone = (searchParams.get("zone") || "").trim();
    const alpha = (searchParams.get("alpha") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const alphaSort = (searchParams.get("alphaSort") || "atoz").trim().toLowerCase();
    const experienceSort = (searchParams.get("experienceSort") || "asc").trim().toLowerCase();
    const sortBy = (searchParams.get("sortBy") || "alpha").trim().toLowerCase();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 18)));

    const nameDir = alphaSort === "ztoa" ? -1 : 1;
    const expDir = experienceSort === "desc" ? -1 : 1;
    const sortSpec =
      sortBy === "experience"
        ? { experience: expDir, name: nameDir }
        : { name: nameDir };

    const filter = { status: "active" };
    if (classification && classification !== "all") {
      filter.classification = classification;
    }
    if (propertyType && propertyType !== "all") {
      filter.propertyType = propertyType;
    }
    if (zone && zone !== "all") {
      filter.zone = zone;
    }
    if (category && category !== "all") {
      filter.category = new RegExp(`^${escapeRegex(category)}`, "i");
    }
    if (alpha && /^[A-Za-z]$/.test(alpha)) {
      filter.name = new RegExp(`^${escapeRegex(alpha)}`, "i");
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: rx },
        { company: rx },
        { designation: rx },
        { locationCity: rx },
        { classification: rx },
      ];
    }

    const [total, items, classifications, propertyTypes, zones] =
      await Promise.all([
        Member.countDocuments(filter),
        Member.find(filter)
          .collation({ locale: "en", numericOrdering: true, strength: 2 })
          .sort(sortSpec)
          .skip((page - 1) * limit)
          .limit(limit)
          .select("-whatsapp") // protect personal WhatsApp unless deliberately shared
          .lean(),
        Member.distinct("classification", {
          status: "active",
          classification: { $nin: ["", null] },
        }),
        Member.distinct("propertyType", {
          status: "active",
          propertyType: { $nin: ["", null] },
        }),
        Member.distinct("zone", {
          status: "active",
          zone: { $nin: ["", null] },
        }),
      ]);

    return NextResponse.json({
      items,
      facets: {
        classifications: classifications.sort(),
        propertyTypes: propertyTypes.sort(),
        zones: zones.sort(),
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logError("public/members/GET", error);
    return NextResponse.json(
      { error: "Failed to load members." },
      { status: 500 }
    );
  }
}
