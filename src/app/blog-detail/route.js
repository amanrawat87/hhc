import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import BlogPost from "@/models/BlogPost";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const urlSlug = (
    searchParams.get("url") ||
    searchParams.get("slug") ||
    searchParams.get("id") ||
    ""
  ).trim();

  if (urlSlug && isDatabaseConfigured()) {
    try {
      await connectDB();
      const post = await BlogPost.findOne({
        $or: [
          { slug: urlSlug.toLowerCase() },
          ...(Number.isFinite(Number(urlSlug)) ? [{ legacyId: Number(urlSlug) }] : []),
        ],
      })
        .select("slug")
        .lean();

      if (post?.slug) {
        return NextResponse.redirect(
          new URL(`/blog/${post.slug}`, request.url),
          301
        );
      }
    } catch {}
  }

  return NextResponse.redirect(
    new URL(urlSlug ? `/blog/${urlSlug}` : "/blog", request.url),
    301
  );
}
