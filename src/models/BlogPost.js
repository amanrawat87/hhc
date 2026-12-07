import mongoose from "mongoose";

const BlogPostSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    category: { type: String, default: "", index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    content: { type: String, default: "" },
    publishedDate: { type: String, default: "" },
    authorName: { type: String, default: "HHC Editorial" },
    metaTitle: { type: String, default: "" },
    metaKeyword: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    tags: { type: [String], default: [], index: true },
    sort: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.BlogPost ||
  mongoose.model("BlogPost", BlogPostSchema);
