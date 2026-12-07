import mongoose from "mongoose";

const BannerSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    title: { type: String, trim: true, default: "" },
    heading: { type: String, trim: true, default: "" },
    detail: { type: String, default: "" },
    link: { type: String, default: "" },
    altText: { type: String, default: "" },
    image: { type: String, required: true },
    position: { type: Number, default: 1, index: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Banner || mongoose.model("Banner", BannerSchema);
