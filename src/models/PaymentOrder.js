import mongoose from "mongoose";

const PaymentOrderSchema = new mongoose.Schema(
  {
    receipt: { type: String, required: true, unique: true },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MembershipPlan",
      required: true,
      index: true,
    },
    planSlug: { type: String, required: true },
    planName: { type: String, required: true },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, default: "", index: true },
    razorpaySignature: { type: String, default: "" },
    amountInPaise: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "refunded"],
      default: "created",
      index: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      firstName: { type: String, default: "", trim: true },
      lastName: { type: String, default: "", trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
      dob: { type: String, default: "" },
      anniversary: { type: String, default: "" },
      companyType: { type: String, default: "" },
      company: { type: String, default: "" },
      designation: { type: String, default: "" },
      businessDescription: { type: String, default: "" },
      businessShare: { type: String, default: "" },
      membershipCategory: { type: String, default: "" },
      readyAsMember: { type: Boolean, default: false },
      city: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      default: null,
    },
    paidAt: { type: Date, default: null },
    webhookVerifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.PaymentOrder ||
  mongoose.model("PaymentOrder", PaymentOrderSchema);
