import mongoose from "mongoose";

const HowItWorksStepSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    title: { type: String, required: true, trim: true },
    detail: { type: String, default: "" },
    image: { type: String, default: "" },
    position: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.HowItWorksStep ||
  mongoose.model("HowItWorksStep", HowItWorksStepSchema);
