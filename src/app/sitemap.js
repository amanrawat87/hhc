import { connectDB, isDatabaseConfigured } from "@/lib/db";
import BlogPost from "@/models/BlogPost";
import CmsPage from "@/models/CmsPage";
import Vendor from "@/models/Vendor";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://happyhotelierclub.com"
  ).replace(/\/$/, "");

  const staticPaths = [
    "",
    "/about-us",
    "/team",
    "/how-it-works",
    "/awards",
    "/l-style",
    "/our-proud-members",
    "/our-elite-members",
    "/testimonials",
    "/photo-gallery",
    "/video-gallery",
    "/faq",
    "/become-a-hhc-member",
    "/become-a-hhc-vendor-member",
    "/membership-for-students",
    "/master-classes",
    "/hhcrun",
    "/digitalmarketingmasterclass",
    "/vendors",
    "/blog",
    "/contact-us",
    "/career",
    "/feedback",
    "/privacy-policy",
    "/return-policy",
    "/shipping-policy",
    "/cancellation-policy",
  ];

  const entries = staticPaths.map((p) => ({
    url: `${baseUrl}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" || p === "/vendors" || p === "/blog" ? "daily" : "weekly",
    priority: p === "" ? 1.0 : p === "/vendors" || p === "/our-proud-members" ? 0.9 : 0.7,
  }));

  if (!isDatabaseConfigured()) return entries;

  try {
    await connectDB();
    const [blogs, vendors, pages] = await Promise.all([
      BlogPost.find({ status: "active" }).select("slug updatedAt").lean(),
      Vendor.find({ status: "active" }).select("slug updatedAt").lean(),
      CmsPage.find({ status: "active" }).select("slug updatedAt").lean(),
    ]);

    for (const b of blogs) {
      entries.push({
        url: `${baseUrl}/blog/${b.slug}`,
        lastModified: b.updatedAt || new Date(),
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
    for (const v of vendors) {
      entries.push({
        url: `${baseUrl}/vendors/${v.slug}`,
        lastModified: v.updatedAt || new Date(),
        changeFrequency: "weekly",
        priority: 0.85,
      });
    }
    for (const p of pages) {
      entries.push({
        url: `${baseUrl}/page/${p.slug}`,
        lastModified: p.updatedAt || new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch {}

  return entries;
}
