import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import CmsPage from "@/models/CmsPage";
import BlogPost from "@/models/BlogPost";
import Vendor from "@/models/Vendor";
import { logError } from "@/lib/logger";

export async function GET(request) {
  const auth = await requirePermission(request, "settings");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const [pages, blogs, vendors] = await Promise.all([
      CmsPage.find({ status: "active" })
        .select("title slug metaTitle metaDescription image")
        .lean(),
      BlogPost.find({ status: "active" })
        .select("title slug metaTitle metaDescription image")
        .lean(),
      Vendor.find({ status: "active" })
        .select("businessName slug description logo")
        .lean(),
    ]);

    const issues = [];
    for (const p of pages) {
      const missing = [];
      if (!p.metaTitle) missing.push("metaTitle");
      if (!p.metaDescription) missing.push("metaDescription");
      if (missing.length) {
        issues.push({
          type: "Page",
          title: p.title,
          slug: `/page/${p.slug}`,
          missing,
        });
      }
    }
    for (const b of blogs) {
      const missing = [];
      if (!b.metaTitle) missing.push("metaTitle");
      if (!b.metaDescription) missing.push("metaDescription");
      if (!b.image) missing.push("image");
      if (missing.length) {
        issues.push({
          type: "Blog",
          title: b.title,
          slug: `/blog/${b.slug}`,
          missing,
        });
      }
    }
    for (const v of vendors) {
      const missing = [];
      if (!v.description) missing.push("description");
      if (!v.logo) missing.push("logo");
      if (missing.length) {
        issues.push({
          type: "Vendor",
          title: v.businessName,
          slug: `/vendors/${v.slug}`,
          missing,
        });
      }
    }

    return NextResponse.json({
      totals: {
        pages: pages.length,
        blogs: blogs.length,
        vendors: vendors.length,
        issuesCount: issues.length,
      },
      issues: issues.slice(0, 100),
    });
  } catch (error) {
    logError("cms/seo/GET", error);
    return NextResponse.json({ error: "Failed to run SEO audit." }, { status: 500 });
  }
}
