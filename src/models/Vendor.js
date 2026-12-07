import mongoose from "mongoose";

const VendorProductSchema = new mongoose.Schema(
  {
    legacyId: Number,
    title: { type: String, required: true, trim: true },
    price: { type: String, default: "" },
    quantity: { type: String, default: "" },
    delivery: { type: String, default: "" },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { _id: true }
);

const VendorBannerSchema = new mongoose.Schema(
  {
    legacyId: Number,
    image: { type: String, required: true },
    position: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { _id: true }
);

const VendorSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    legacyToken: { type: String, default: "", index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    ownerName: { type: String, default: "" },
    businessName: { type: String, required: true, trim: true },
    businessCategory: { type: String, default: "", index: true },
    vendorTier: {
      type: String,
      enum: ["Star", "Preferred", "Listed"],
      default: "Listed",
      index: true,
    },
    subcategoryLegacyId: { type: Number, index: true },
    subcategoryName: { type: String, default: "" },
    subcategorySlug: { type: String, default: "", index: true },
    email: { type: String, default: "", lowercase: true, trim: true },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    websiteUrl: { type: String, default: "" },
    address: { type: String, default: "" },
    cityLegacyId: { type: Number, default: 0 },
    cityName: { type: String, default: "", index: true },
    stateLegacyId: { type: Number, default: 0 },
    stateName: { type: String, default: "" },
    country: { type: String, default: "India" },
    zipcode: { type: String, default: "" },
    logo: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    tagline: { type: String, default: "" },
    joinedAt: { type: Date, default: Date.now },
    description: { type: String, default: "" },
    founder: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
      designation: { type: String, default: "" },
    },
    contactPerson: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
      designation: { type: String, default: "" },
      image: { type: String, default: "" },
    },
    about: {
      title: { type: String, default: "" },
      text: { type: String, default: "" },
      image: { type: String, default: "" },
    },
    banners: { type: [VendorBannerSchema], default: [] },
    products: { type: [VendorProductSchema], default: [] },
    videoUrls: { type: [String], default: [] },
    mapEmbedUrl: { type: String, default: "" },
    verified: { type: Boolean, default: false, index: true },
    sortOrder: { type: Number, default: 99, index: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    likesCount: { type: Number, default: 0 },
    dislikesCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

VendorSchema.index({
  businessName: "text",
  businessCategory: "text",
  subcategoryName: "text",
  cityName: "text",
  description: "text",
});

export default mongoose.models.Vendor || mongoose.model("Vendor", VendorSchema);
