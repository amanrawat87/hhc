import mongoose from "mongoose";

const VendorRequirementSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      index: true,
    },
    vendorLegacyId: { type: Number, index: true },
    vendorName: { type: String, default: "" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    requirement: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
      index: true,
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.VendorRequirement ||
  mongoose.model("VendorRequirement", VendorRequirementSchema);
