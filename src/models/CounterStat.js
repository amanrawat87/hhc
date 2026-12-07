import mongoose from "mongoose";

const CounterStatSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    icon: { type: String, default: "" },
    countText: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    showIcon: { type: Boolean, default: true },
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

export default mongoose.models.CounterStat ||
  mongoose.model("CounterStat", CounterStatSchema);
