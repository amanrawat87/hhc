import mongoose from "mongoose";

const EventPhotoSchema = new mongoose.Schema(
  {
    legacyId: Number,
    image: { type: String, required: true },
    altText: { type: String, default: "" },
    sort: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { _id: true }
);

const EventSchema = new mongoose.Schema(
  {
    legacySource: {
      type: String,
      enum: ["pastevent", "trendy", "upcoming", "custom"],
      default: "pastevent",
    },
    legacyId: { type: Number, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, index: true },
    category: {
      type: String,
      enum: ["upcoming", "past", "trendy", "masterclass", "hhcrun"],
      default: "past",
      index: true,
    },
    dateText: { type: String, default: "" },
    timeText: { type: String, default: "" },
    place: { type: String, default: "" },
    detail: { type: String, default: "" },
    image: { type: String, default: "" },
    url: { type: String, default: "" },
    buttonLabel: { type: String, default: "Learn More" },
    photos: { type: [EventPhotoSchema], default: [] },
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

export default mongoose.models.Event || mongoose.model("Event", EventSchema);
