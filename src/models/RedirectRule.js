import mongoose from "mongoose";

const RedirectRuleSchema = new mongoose.Schema(
  {
    source: { type: String, required: true, unique: true, trim: true },
    destination: { type: String, required: true, trim: true },
    statusCode: { type: Number, enum: [301, 302], default: 301 },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    hits: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.RedirectRule ||
  mongoose.model("RedirectRule", RedirectRuleSchema);
