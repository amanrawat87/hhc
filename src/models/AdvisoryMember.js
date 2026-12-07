import mongoose from "mongoose";

const AdvisoryMemberSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    designation: { type: String, default: "" },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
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

export default mongoose.models.AdvisoryMember ||
  mongoose.model("AdvisoryMember", AdvisoryMemberSchema);
