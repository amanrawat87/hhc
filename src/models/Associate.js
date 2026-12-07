import mongoose from "mongoose";

const AssociateSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    name: { type: String, default: "" },
    image: { type: String, required: true },
    altText: { type: String, default: "" },
    websiteUrl: { type: String, default: "" },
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

export default mongoose.models.Associate ||
  mongoose.model("Associate", AssociateSchema);
