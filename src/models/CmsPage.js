import mongoose from "mongoose";

const CmsPageSchema = new mongoose.Schema(
  {
    legacySource: { type: String, default: "cms" },
    legacyId: { type: Number, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    subname: { type: String, default: "" },
    section: { type: String, default: "general", index: true },
    content: { type: String, default: "" },
    image: { type: String, default: "" },
    bannerImage: { type: String, default: "" },
    metaTitle: { type: String, default: "" },
    metaKeyword: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    sort: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.CmsPage || mongoose.model("CmsPage", CmsPageSchema);
