import mongoose from "mongoose";

const AwardSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, default: "" },
    image: { type: String, default: "" },
    altText: { type: String, default: "" },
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

export default mongoose.models.Award || mongoose.model("Award", AwardSchema);
