import mongoose from "mongoose";

const MemberSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    subname: { type: String, default: "" },
    detail: { type: String, default: "" },
    image: { type: String, default: "" },
    position: { type: Number, default: 999, index: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    isHome: { type: Boolean, default: false, index: true },
    company: { type: String, default: "" },
    designation: { type: String, default: "" },
    classification: { type: String, default: "", index: true },
    tags: { type: String, default: "" },
    zone: { type: String, default: "", index: true },
    experience: { type: String, default: "" },
    memberSince: { type: String, default: "" },
    locationCity: { type: String, default: "" },
    category: { type: String, default: "Proud Member", index: true },
    whatsapp: { type: String, default: "" },
    propertyType: { type: String, default: "", index: true },
    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    linkedin: { type: String, default: "" },
  },
  { timestamps: true }
);

MemberSchema.index({
  name: "text",
  company: "text",
  designation: "text",
  locationCity: "text",
  tags: "text",
});

export default mongoose.models.Member || mongoose.model("Member", MemberSchema);
