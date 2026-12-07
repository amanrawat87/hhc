import mongoose from "mongoose";

const GalleryPhotoSchema = new mongoose.Schema(
  {
    legacySource: { type: String, default: "photo" },
    legacyId: { type: Number, index: true },
    albumId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GalleryAlbum",
      index: true,
    },
    albumLegacyId: { type: Number, index: true },
    albumName: { type: String, default: "" },
    title: { type: String, default: "" },
    image: { type: String, required: true },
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

export default mongoose.models.GalleryPhoto ||
  mongoose.model("GalleryPhoto", GalleryPhotoSchema);
