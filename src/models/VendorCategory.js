import mongoose from "mongoose";

const VendorCategorySchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    legacySource: { type: String, default: "vendor_category" },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String, default: "" },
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

export default mongoose.models.VendorCategory ||
  mongoose.model("VendorCategory", VendorCategorySchema);
