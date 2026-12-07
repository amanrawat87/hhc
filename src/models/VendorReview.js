import mongoose from "mongoose";

const VendorReviewSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      index: true,
    },
    vendorLegacyId: { type: Number, index: true },
    stars: { type: Number, min: 1, max: 5, default: 5 },
    name: { type: String, required: true, trim: true },
    review: { type: String, required: true, trim: true },
    reply: { type: String, default: "" },
    replyDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.VendorReview ||
  mongoose.model("VendorReview", VendorReviewSchema);
