import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import GalleryAlbum from "@/models/GalleryAlbum";
import GalleryPhoto from "@/models/GalleryPhoto";
import { logError } from "@/lib/logger";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const album = (searchParams.get("album") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 24)));

    const filter = { status: "active" };
    if (album && album !== "all") {
      filter.$or = [{ albumName: album }, { albumLegacyId: Number(album) || -1 }];
    }

    const [total, photos, albums] = await Promise.all([
      GalleryPhoto.countDocuments(filter),
      GalleryPhoto.find(filter)
        .sort({ sort: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      GalleryAlbum.find({ status: "active" }).sort({ sort: 1 }).lean(),
    ]);

    return NextResponse.json({
      photos,
      albums,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logError("public/gallery/GET", error);
    return NextResponse.json(
      { error: "Failed to fetch gallery." },
      { status: 500 }
    );
  }
}
