import mongoose from "mongoose";

const VideoItemSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    title: { type: String, required: true, trim: true },
    youtubeUrl: { type: String, required: true, trim: true },
    youtubeId: { type: String, default: "" },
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

export default mongoose.models.VideoItem ||
  mongoose.model("VideoItem", VideoItemSchema);
