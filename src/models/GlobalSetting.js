import mongoose from "mongoose";

const GlobalSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    siteTitle: {
      type: String,
      default: "Happy Hotelier Club",
    },
    metaKeyword: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    logoUrl: { type: String, default: "" },
    faviconUrl: { type: String, default: "" },
    phone1: { type: String, default: "" },
    phone2: { type: String, default: "" },
    email1: { type: String, default: "" },
    email2: { type: String, default: "" },
    address: { type: String, default: "" },
    aboutSummary: { type: String, default: "" },
    mapEmbedUrl: { type: String, default: "" },
    social: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      twitter: { type: String, default: "" },
      youtube: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
    },
    announcement: {
      enabled: { type: Boolean, default: false },
      text: { type: String, default: "" },
      link: { type: String, default: "" },
    },
    payments: {
      razorpayEnabled: { type: Boolean, default: true },
      currency: { type: String, default: "INR" },
    },
    enquiryNotifyEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.GlobalSetting ||
  mongoose.model("GlobalSetting", GlobalSettingSchema);
