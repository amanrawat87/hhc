import { z } from "zod";
import Banner from "@/models/Banner";
import CmsPage from "@/models/CmsPage";
import CounterStat from "@/models/CounterStat";
import HowItWorksStep from "@/models/HowItWorksStep";
import Event from "@/models/Event";
import HappyMoment from "@/models/HappyMoment";
import InstagramReel from "@/models/InstagramReel";
import Member from "@/models/Member";
import AdvisoryMember from "@/models/AdvisoryMember";
import Associate from "@/models/Associate";
import Award from "@/models/Award";
import GalleryAlbum from "@/models/GalleryAlbum";
import GalleryPhoto from "@/models/GalleryPhoto";
import VideoItem from "@/models/VideoItem";
import BlogCategory from "@/models/BlogCategory";
import BlogPost from "@/models/BlogPost";
import BlogComment from "@/models/BlogComment";
import Testimonial from "@/models/Testimonial";
import FaqItem from "@/models/FaqItem";
import VendorCategory from "@/models/VendorCategory";
import VendorSubcategory from "@/models/VendorSubcategory";
import VendorReview from "@/models/VendorReview";
import VendorRequirement from "@/models/VendorRequirement";
import MembershipPlan from "@/models/MembershipPlan";
import RedirectRule from "@/models/RedirectRule";

const statusEnum = z.enum(["active", "inactive"]);

function extractYouTubeId(url) {
  const match =
    String(url || "").match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/
    ) || [];
  return match[1] || "";
}

const bannerSchema = z.object({
  title: z.string().trim().optional().default(""),
  heading: z.string().trim().optional().default(""),
  detail: z.string().trim().optional().default(""),
  link: z.string().trim().optional().default(""),
  altText: z.string().trim().optional().default(""),
  image: z.string().trim().min(1, "Banner image is required"),
  position: z.coerce.number().int().min(0).optional().default(1),
  status: statusEnum.optional().default("active"),
});

const pageSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  slug: z.string().trim().optional(),
  subname: z.string().trim().optional().default(""),
  section: z.string().trim().optional().default("general"),
  content: z.string().optional().default(""),
  image: z.string().trim().optional().default(""),
  bannerImage: z.string().trim().optional().default(""),
  metaTitle: z.string().trim().optional().default(""),
  metaKeyword: z.string().trim().optional().default(""),
  metaDescription: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const counterSchema = z.object({
  icon: z.string().trim().optional().default(""),
  countText: z.string().trim().min(1, "Count text is required"),
  label: z.string().trim().min(1, "Label is required"),
  showIcon: z.boolean().optional().default(true),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const workStepSchema = z.object({
  title: z.string().trim().min(1, "Step title is required"),
  detail: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  position: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const eventSchema = z.object({
  title: z.string().trim().min(1, "Event title is required"),
  slug: z.string().trim().optional(),
  category: z
    .enum(["upcoming", "past", "trendy", "masterclass", "hhcrun"])
    .optional()
    .default("upcoming"),
  dateText: z.string().trim().optional().default(""),
  timeText: z.string().trim().optional().default(""),
  place: z.string().trim().optional().default(""),
  detail: z.string().optional().default(""),
  image: z.string().trim().optional().default(""),
  url: z.string().trim().optional().default(""),
  buttonLabel: z.string().trim().optional().default("Learn More"),
  photos: z
    .array(
      z.object({
        image: z.string().trim().min(1),
        altText: z.string().optional().default(""),
        sort: z.coerce.number().optional().default(0),
        status: statusEnum.optional().default("active"),
      })
    )
    .optional(),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const momentSchema = z.object({
  title: z.string().trim().min(1, "Moment title is required"),
  slug: z.string().trim().optional(),
  photos: z
    .array(z.object({ image: z.string().trim().min(1) }))
    .optional()
    .default([]),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const instagramSchema = z.object({
  embedUrl: z.string().trim().min(1, "Instagram embed/URL is required"),
  caption: z.string().trim().optional().default(""),
  thumbnail: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const memberSchema = z.object({
  name: z.string().trim().min(1, "Member name is required"),
  subname: z.string().trim().optional().default(""),
  detail: z.string().optional().default(""),
  image: z.string().trim().optional().default(""),
  position: z.coerce.number().int().min(0).optional().default(999),
  status: statusEnum.optional().default("active"),
  isHome: z.boolean().optional().default(false),
  company: z.string().trim().optional().default(""),
  designation: z.string().trim().optional().default(""),
  classification: z.string().trim().optional().default(""),
  tags: z.string().trim().optional().default(""),
  zone: z.string().trim().optional().default(""),
  experience: z.string().trim().optional().default(""),
  memberSince: z.string().trim().optional().default(""),
  locationCity: z.string().trim().optional().default(""),
  category: z.string().trim().optional().default("Proud Member"),
  whatsapp: z.string().trim().optional().default(""),
  propertyType: z.string().trim().optional().default(""),
  instagram: z.string().trim().optional().default(""),
  facebook: z.string().trim().optional().default(""),
  linkedin: z.string().trim().optional().default(""),
});

const advisorySchema = z.object({
  name: z.string().trim().min(1, "Advisor name is required"),
  designation: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  description: z.string().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const associateSchema = z.object({
  name: z.string().trim().optional().default(""),
  image: z.string().trim().min(1, "Logo image is required"),
  altText: z.string().trim().optional().default(""),
  websiteUrl: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const awardSchema = z.object({
  title: z.string().trim().min(1, "Award title is required"),
  url: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  altText: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const galleryAlbumSchema = z.object({
  title: z.string().trim().min(1, "Album title is required"),
  slug: z.string().trim().optional(),
  detail: z.string().trim().optional().default(""),
  coverImage: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const galleryPhotoSchema = z.object({
  albumId: z.string().trim().optional().nullable(),
  albumName: z.string().trim().optional().default(""),
  title: z.string().trim().optional().default(""),
  image: z.string().trim().min(1, "Photo image is required"),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const videoSchema = z.object({
  title: z.string().trim().min(1, "Video title is required"),
  youtubeUrl: z.string().trim().min(1, "YouTube URL is required"),
  thumbnail: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const blogCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  slug: z.string().trim().optional(),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const blogSchema = z.object({
  title: z.string().trim().min(1, "Article title is required"),
  slug: z.string().trim().optional(),
  category: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  excerpt: z.string().trim().optional().default(""),
  content: z.string().optional().default(""),
  publishedDate: z.string().trim().optional().default(""),
  authorName: z.string().trim().optional().default("HHC Editorial"),
  metaTitle: z.string().trim().optional().default(""),
  metaKeyword: z.string().trim().optional().default(""),
  metaDescription: z.string().trim().optional().default(""),
  tags: z.array(z.string().trim()).optional().default([]),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const blogCommentUpdateSchema = z.object({
  name: z.string().trim().optional(),
  email: z.string().trim().email().optional(),
  message: z.string().trim().optional(),
  reply: z.string().trim().optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
});

const testimonialSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  profession: z.string().trim().optional().default(""),
  detail: z.string().trim().min(1, "Testimonial content is required"),
  date: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  position: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const faqSchema = z.object({
  question: z.string().trim().min(1, "Question is required"),
  answer: z.string().min(1, "Answer is required"),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const vendorCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  slug: z.string().trim().optional(),
  image: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const vendorSubcategorySchema = z.object({
  name: z.string().trim().min(1, "Subcategory name is required"),
  slug: z.string().trim().optional(),
  image: z.string().trim().optional().default(""),
  categorySlug: z.string().trim().optional().default(""),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const vendorReviewSchema = z.object({
  stars: z.coerce.number().int().min(1).max(5).optional().default(5),
  name: z.string().trim().min(1).optional(),
  review: z.string().trim().min(1).optional(),
  reply: z.string().trim().optional().default(""),
  status: z.enum(["pending", "approved", "rejected"]).optional().default("pending"),
});

const vendorRequirementSchema = z.object({
  status: z.enum(["new", "contacted", "closed"]).optional(),
});

const planSchema = z.object({
  name: z.string().trim().min(1, "Plan name is required"),
  slug: z.string().trim().optional(),
  category: z.enum([
    "hotelier",
    "vendor",
    "student",
    "masterclass",
    "hhcrun",
    "sponsorship",
  ]),
  tierCode: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  amountInPaise: z.coerce.number().int().min(0),
  currency: z.string().trim().optional().default("INR"),
  billingCycle: z
    .enum(["one_time", "annual", "lifetime"])
    .optional()
    .default("annual"),
  features: z.array(z.string().trim()).optional().default([]),
  razorpayEnabled: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
  sort: z.coerce.number().int().min(0).optional().default(0),
  status: statusEnum.optional().default("active"),
});

const redirectSchema = z.object({
  source: z
    .string()
    .trim()
    .min(1, "Source path is required")
    .refine((s) => s.startsWith("/"), "Source path must start with '/'"),
  destination: z.string().trim().min(1, "Destination path is required"),
  statusCode: z.coerce.number().refine((v) => v === 301 || v === 302, {
    message: "Status code must be 301 or 302",
  }),
  status: statusEnum.optional().default("active"),
});

export const CMS_REGISTRY = {
  banners: {
    model: Banner,
    moduleKey: "banners",
    searchFields: ["title", "heading", "detail"],
    defaultSort: { position: 1, createdAt: -1 },
    createSchema: bannerSchema,
    updateSchema: bannerSchema.partial(),
  },
  pages: {
    model: CmsPage,
    moduleKey: "pages",
    searchFields: ["title", "slug", "section"],
    categoryField: "section",
    defaultSort: { sort: 1, createdAt: -1 },
    htmlFields: ["content"],
    slugField: "slug",
    slugSourceField: "title",
    createSchema: pageSchema,
    updateSchema: pageSchema.partial(),
  },
  counters: {
    model: CounterStat,
    moduleKey: "works",
    searchFields: ["label", "countText"],
    defaultSort: { sort: 1, createdAt: -1 },
    createSchema: counterSchema,
    updateSchema: counterSchema.partial(),
  },
  works: {
    model: HowItWorksStep,
    moduleKey: "works",
    searchFields: ["title", "detail"],
    defaultSort: { position: 1, createdAt: -1 },
    createSchema: workStepSchema,
    updateSchema: workStepSchema.partial(),
  },
  events: {
    model: Event,
    moduleKey: "events",
    searchFields: ["title", "place", "dateText"],
    categoryField: "category",
    defaultSort: { sort: 1, createdAt: -1 },
    htmlFields: ["detail"],
    slugField: "slug",
    slugSourceField: "title",
    createSchema: eventSchema,
    updateSchema: eventSchema.partial(),
  },
  moments: {
    model: HappyMoment,
    moduleKey: "moments",
    searchFields: ["title", "slug"],
    defaultSort: { sort: 1, createdAt: -1 },
    slugField: "slug",
    slugSourceField: "title",
    createSchema: momentSchema,
    updateSchema: momentSchema.partial(),
  },
  instagram: {
    model: InstagramReel,
    moduleKey: "moments",
    searchFields: ["caption", "embedUrl"],
    defaultSort: { sort: 1, createdAt: -1 },
    createSchema: instagramSchema,
    updateSchema: instagramSchema.partial(),
  },
  members: {
    model: Member,
    moduleKey: "members",
    searchFields: ["name", "company", "designation", "locationCity", "zone"],
    categoryField: "category",
    defaultSort: { position: 1, createdAt: -1 },
    htmlFields: ["detail"],
    createSchema: memberSchema,
    updateSchema: memberSchema.partial(),
  },
  team: {
    model: Member,
    moduleKey: "team",
    searchFields: ["name", "company", "designation", "category"],
    categoryField: "category",
    defaultSort: { position: 1, createdAt: -1 },
    htmlFields: ["detail"],
    createSchema: memberSchema,
    updateSchema: memberSchema.partial(),
  },
  advisory: {
    model: AdvisoryMember,
    moduleKey: "advisory",
    searchFields: ["name", "designation"],
    defaultSort: { sort: 1, createdAt: -1 },
    htmlFields: ["description"],
    createSchema: advisorySchema,
    updateSchema: advisorySchema.partial(),
  },
  associates: {
    model: Associate,
    moduleKey: "associates",
    searchFields: ["name", "altText"],
    defaultSort: { sort: 1, createdAt: -1 },
    createSchema: associateSchema,
    updateSchema: associateSchema.partial(),
  },
  awards: {
    model: Award,
    moduleKey: "awards",
    searchFields: ["title", "altText"],
    defaultSort: { sort: 1, createdAt: -1 },
    createSchema: awardSchema,
    updateSchema: awardSchema.partial(),
  },
  "gallery-albums": {
    model: GalleryAlbum,
    moduleKey: "gallery",
    searchFields: ["title", "detail"],
    defaultSort: { sort: 1, createdAt: -1 },
    slugField: "slug",
    slugSourceField: "title",
    createSchema: galleryAlbumSchema,
    updateSchema: galleryAlbumSchema.partial(),
  },
  "gallery-photos": {
    model: GalleryPhoto,
    moduleKey: "gallery",
    searchFields: ["title", "albumName"],
    categoryField: "albumName",
    defaultSort: { sort: 1, createdAt: -1 },
    createSchema: galleryPhotoSchema,
    updateSchema: galleryPhotoSchema.partial(),
  },
  videos: {
    model: VideoItem,
    moduleKey: "videos",
    searchFields: ["title", "youtubeUrl"],
    defaultSort: { sort: 1, createdAt: -1 },
    transform: (data) => {
      if (data.youtubeUrl) {
        const ytId = extractYouTubeId(data.youtubeUrl);
        data.youtubeId = ytId;
        if (!data.thumbnail && ytId) {
          data.thumbnail = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
        }
      }
      return data;
    },
    createSchema: videoSchema,
    updateSchema: videoSchema.partial(),
  },
  "blog-categories": {
    model: BlogCategory,
    moduleKey: "blogs",
    searchFields: ["name", "slug"],
    defaultSort: { sort: 1, createdAt: -1 },
    slugField: "slug",
    slugSourceField: "name",
    createSchema: blogCategorySchema,
    updateSchema: blogCategorySchema.partial(),
  },
  blogs: {
    model: BlogPost,
    moduleKey: "blogs",
    searchFields: ["title", "slug", "category", "authorName"],
    categoryField: "category",
    defaultSort: { sort: 1, createdAt: -1 },
    htmlFields: ["content"],
    slugField: "slug",
    slugSourceField: "title",
    createSchema: blogSchema,
    updateSchema: blogSchema.partial(),
  },
  "blog-comments": {
    model: BlogComment,
    moduleKey: "blogs",
    searchFields: ["name", "email", "message", "blogSlug"],
    defaultSort: { createdAt: -1 },
    transform: (data) => {
      if (data.reply) data.replyDate = new Date();
      return data;
    },
    createSchema: blogCommentUpdateSchema,
    updateSchema: blogCommentUpdateSchema.partial(),
  },
  testimonials: {
    model: Testimonial,
    moduleKey: "testimonials",
    searchFields: ["name", "profession", "detail"],
    defaultSort: { position: 1, createdAt: -1 },
    createSchema: testimonialSchema,
    updateSchema: testimonialSchema.partial(),
  },
  faqs: {
    model: FaqItem,
    moduleKey: "faqs",
    searchFields: ["question", "answer"],
    defaultSort: { sort: 1, createdAt: -1 },
    htmlFields: ["answer"],
    createSchema: faqSchema,
    updateSchema: faqSchema.partial(),
  },
  "vendor-categories": {
    model: VendorCategory,
    moduleKey: "vendors",
    searchFields: ["name", "slug"],
    defaultSort: { sort: 1, createdAt: -1 },
    slugField: "slug",
    slugSourceField: "name",
    createSchema: vendorCategorySchema,
    updateSchema: vendorCategorySchema.partial(),
  },
  "vendor-subcategories": {
    model: VendorSubcategory,
    moduleKey: "vendors",
    searchFields: ["name", "slug", "categorySlug"],
    defaultSort: { sort: 1, createdAt: -1 },
    slugField: "slug",
    slugSourceField: "name",
    createSchema: vendorSubcategorySchema,
    updateSchema: vendorSubcategorySchema.partial(),
  },
  "vendor-reviews": {
    model: VendorReview,
    moduleKey: "vendors",
    searchFields: ["name", "review"],
    defaultSort: { submittedAt: -1 },
    transform: (data) => {
      if (data.reply) data.replyDate = new Date();
      return data;
    },
    createSchema: vendorReviewSchema,
    updateSchema: vendorReviewSchema.partial(),
  },
  "vendor-requirements": {
    model: VendorRequirement,
    moduleKey: "vendors",
    searchFields: ["name", "email", "vendorName", "requirement"],
    defaultSort: { submittedAt: -1 },
    createSchema: vendorRequirementSchema,
    updateSchema: vendorRequirementSchema.partial(),
  },
  plans: {
    model: MembershipPlan,
    moduleKey: "payments",
    searchFields: ["name", "slug", "tierCode"],
    categoryField: "category",
    defaultSort: { sort: 1, createdAt: -1 },
    slugField: "slug",
    slugSourceField: "name",
    createSchema: planSchema,
    updateSchema: planSchema.partial(),
  },
  redirects: {
    model: RedirectRule,
    moduleKey: "settings",
    searchFields: ["source", "destination"],
    defaultSort: { createdAt: -1 },
    createSchema: redirectSchema,
    updateSchema: redirectSchema.partial(),
  },
};
