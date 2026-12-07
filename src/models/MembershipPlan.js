import mongoose from "mongoose";

const MembershipPlanSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        "hotelier",
        "vendor",
        "student",
        "masterclass",
        "hhcrun",
        "sponsorship",
      ],
      required: true,
      index: true,
    },
    tierCode: { type: String, default: "" },
    description: { type: String, default: "" },
    amountInPaise: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    billingCycle: {
      type: String,
      enum: ["one_time", "annual", "lifetime"],
      default: "annual",
    },
    features: { type: [String], default: [] },
    razorpayEnabled: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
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

export default mongoose.models.MembershipPlan ||
  mongoose.model("MembershipPlan", MembershipPlanSchema);
