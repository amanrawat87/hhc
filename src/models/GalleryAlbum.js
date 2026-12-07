import mongoose from "mongoose";

const GalleryAlbumSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, index: true },
    detail: { type: String, default: "" },
    coverImage: { type: String, default: "" },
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

export default mongoose.models.GalleryAlbum ||
  mongoose.model("GalleryAlbum", GalleryAlbumSchema);
