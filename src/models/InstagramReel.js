import mongoose from "mongoose";

const InstagramReelSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    embedUrl: { type: String, required: true, trim: true },
    caption: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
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

export default mongoose.models.InstagramReel ||
  mongoose.model("InstagramReel", InstagramReelSchema);
