import { cache } from "react";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import AdvisoryMember from "@/models/AdvisoryMember";
import Associate from "@/models/Associate";
import Award from "@/models/Award";
import Banner from "@/models/Banner";
import BlogComment from "@/models/BlogComment";
import BlogPost from "@/models/BlogPost";
import CmsPage from "@/models/CmsPage";
import CounterStat from "@/models/CounterStat";
import Event from "@/models/Event";
import FaqItem from "@/models/FaqItem";
import GlobalSetting from "@/models/GlobalSetting";
import HappyMoment from "@/models/HappyMoment";
import HowItWorksStep from "@/models/HowItWorksStep";
import InstagramReel from "@/models/InstagramReel";
import Member from "@/models/Member";
import MembershipPlan from "@/models/MembershipPlan";
import Testimonial from "@/models/Testimonial";
import Vendor from "@/models/Vendor";
import VendorReview from "@/models/VendorReview";
import VendorSubcategory from "@/models/VendorSubcategory";
import VideoItem from "@/models/VideoItem";

export function toPlain(data) {
  if (data === null || data === undefined) return data;
  return JSON.parse(JSON.stringify(data));
}

export const getGlobalSettings = cache(async () => {
  if (!isDatabaseConfigured()) return null;
  try {
    await connectDB();
    const doc = await GlobalSetting.findOne({ key: "default" }).lean();
    return toPlain(doc);
  } catch {
    return null;
  }
});

export const getHomepageData = cache(async () => {
  if (!isDatabaseConfigured()) return null;
  await connectDB();

  const [
    banners,
    aboutPage,
    counters,
    works,
    upcomingEvents,
    pastEvents,
    trendyEvents,
    founders,
    homeMembers,
    advisory,
    moments,
    associates,
    awards,
    reels,
    testimonials,
    blogs,
    starVendors,
  ] = await Promise.all([
    Banner.find({ status: "active" }).sort({ position: 1 }).lean(),
    CmsPage.findOne({ slug: "about-us-overview", status: "active" }).lean(),
    CounterStat.find({ status: "active" }).sort({ sort: 1 }).lean(),
    HowItWorksStep.find({ status: "active" }).sort({ position: 1 }).lean(),
    Event.find({ status: "active", category: "upcoming" }).sort({ sort: 1 }).lean(),
    Event.find({ status: "active", category: "past" }).sort({ sort: 1 }).lean(),
    Event.find({ status: "active", category: "trendy" }).sort({ sort: 1 }).limit(6).lean(),
    Member.find({ status: "active", isHome: false, subname: /founder/i })
      .sort({ position: 1 })
      .limit(4)
      .select("-whatsapp")
      .lean(),
    Member.find({ status: "active", isHome: true }).sort({ position: 1 }).limit(120).select("-whatsapp").lean(),
    AdvisoryMember.find({ status: "active" }).sort({ sort: 1 }).lean(),
    HappyMoment.find({ status: "active" }).sort({ sort: 1 }).limit(6).lean(),
    Associate.find({ status: "active" }).sort({ sort: 1 }).lean(),
    Award.find({ status: "active" }).sort({ sort: 1 }).limit(8).lean(),
    InstagramReel.find({ status: "active" }).sort({ sort: 1 }).lean(),
    Testimonial.find({ status: "active" }).sort({ position: 1 }).limit(8).lean(),
    BlogPost.find({ status: "active" }).sort({ sort: 1, createdAt: -1 }).limit(3).lean(),
    Vendor.find({ status: "active", vendorTier: "Star" })
      .sort({ verified: -1, sortOrder: 1 })
      .limit(6)
      .select("slug businessName vendorTier subcategoryName cityName logo coverImage verified")
      .lean(),
  ]);

  return toPlain({
    banners,
    aboutPage,
    counters,
    works,
    upcomingEvents,
    pastEvents,
    trendyEvents,
    founders,
    homeMembers,
    advisory,
    moments,
    associates,
    awards,
    reels,
    testimonials,
    blogs,
    starVendors,
  });
});

export async function getCmsPageBySlug(slugCandidates) {
  if (!isDatabaseConfigured()) return null;
  await connectDB();
  const slugs = Array.isArray(slugCandidates) ? slugCandidates : [slugCandidates];
  const doc = await CmsPage.findOne({ slug: { $in: slugs }, status: "active" }).lean();
  return toPlain(doc);
}

export async function getAboutPageData() {
  if (!isDatabaseConfigured()) return { aboutPage: null, counters: [] };
  await connectDB();
  const [aboutOverview, aboutCategory, counters] = await Promise.all([
    CmsPage.findOne({ slug: "about-us-overview", status: "active" }).lean(),
    CmsPage.findOne({ slug: "about-us", status: "active" }).lean(),
    CounterStat.find({ status: "active" }).sort({ sort: 1 }).lean(),
  ]);
  return toPlain({
    aboutPage: aboutOverview || aboutCategory,
    counters,
  });
}

export async function getFaqsList() {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  return toPlain(await FaqItem.find({ status: "active" }).sort({ sort: 1 }).lean());
}

export async function getVideosList() {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  return toPlain(await VideoItem.find({ status: "active" }).sort({ sort: 1 }).lean());
}

export async function getHappyMomentsList(limit = 6) {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  return toPlain(
    await HappyMoment.find({ status: "active" }).sort({ sort: 1 }).limit(limit).lean()
  );
}

export async function getInstagramReelsList() {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  return toPlain(
    await InstagramReel.find({ status: "active" }).sort({ sort: 1 }).lean()
  );
}

export async function getTestimonialsList() {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  return toPlain(
    await Testimonial.find({ status: "active" }).sort({ position: 1 }).lean()
  );
}

export async function getBlogsList({ category = "", tag = "" } = {}) {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  const filter = { status: "active" };
  if (category) filter.category = category;
  if (tag) filter.tags = tag;
  return toPlain(
    await BlogPost.find(filter).sort({ sort: 1, createdAt: -1 }).lean()
  );
}

export async function getBlogBySlug(slug) {
  if (!isDatabaseConfigured()) return null;
  await connectDB();
  const post = await BlogPost.findOne({ slug, status: "active" }).lean();
  if (!post) return null;
  const comments = await BlogComment.find({
    $or: [{ blogPostId: post._id }, { blogSlug: slug }],
    status: "approved",
  })
    .sort({ commentDate: -1 })
    .lean();
  return toPlain({ post, comments });
}

export async function getPlansByCategory(category) {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  const filter = { status: "active" };
  if (category) filter.category = category;
  return toPlain(await MembershipPlan.find(filter).sort({ sort: 1 }).lean());
}

export async function getVendorDirectoryBootstrap() {
  if (!isDatabaseConfigured()) return { subcategories: [], starCount: 0 };
  await connectDB();
  const [subcategories, starCount] = await Promise.all([
    VendorSubcategory.find({ status: "active" }).sort({ sort: 1 }).lean(),
    Vendor.countDocuments({ status: "active", vendorTier: "Star" }),
  ]);
  return toPlain({ subcategories, starCount });
}

export async function getVendorsByTier(tierName) {
  if (!isDatabaseConfigured()) return { items: [], subcategories: [], cities: [], nowMs: Date.now() };
  await connectDB();
  const filter = {
    status: "active",
    vendorTier: new RegExp(`^${tierName}$`, "i"),
  };
  const [items, subcategories, cities] = await Promise.all([
    Vendor.find(filter)
      .sort({ sortOrder: 1, legacyId: 1, joinedAt: 1, businessName: 1 })
      .select(
        "slug businessName businessCategory tagline ownerName vendorTier subcategoryName subcategorySlug address cityName stateName zipcode country phone whatsapp websiteUrl email logo coverImage contactPerson founder about products joinedAt createdAt verified"
      )
      .lean(),
    VendorSubcategory.find({ status: "active" }).sort({ sort: 1 }).lean(),
    Vendor.distinct("cityName", { ...filter, cityName: { $nin: ["", null] } }),
  ]);
  return toPlain({ items, subcategories, cities: cities.sort(), nowMs: Date.now() });
}

export async function getVendorProfileBySlug(slug) {
  if (!isDatabaseConfigured()) return null;
  await connectDB();
  const vendor = await Vendor.findOne({ slug, status: "active" }).lean();
  if (!vendor) return null;
  const reviews = await VendorReview.find({
    $or: [{ vendorId: vendor._id }, { vendorLegacyId: vendor.legacyId || -1 }],
    status: "approved",
  })
    .sort({ submittedAt: -1 })
    .lean();
  return toPlain({ vendor, reviews });
}
