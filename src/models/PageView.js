import mongoose from "mongoose";

const PageViewSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, index: true },
    referrer: { type: String, default: "" },
    dayBucket: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.PageView ||
  mongoose.model("PageView", PageViewSchema);
