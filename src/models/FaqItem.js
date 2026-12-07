import mongoose from "mongoose";

const FaqItemSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true },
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

export default mongoose.models.FaqItem ||
  mongoose.model("FaqItem", FaqItemSchema);
