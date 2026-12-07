import mongoose from "mongoose";

const MomentPhotoSchema = new mongoose.Schema(
  {
    legacyId: Number,
    image: { type: String, required: true },
  },
  { _id: true }
);

const HappyMomentSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, index: true },
    photos: { type: [MomentPhotoSchema], default: [] },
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

export default mongoose.models.HappyMoment ||
  mongoose.model("HappyMoment", HappyMomentSchema);
