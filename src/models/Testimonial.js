import mongoose from "mongoose";

const TestimonialSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    profession: { type: String, default: "" },
    detail: { type: String, required: true },
    date: { type: String, default: "" },
    image: { type: String, default: "" },
    position: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Testimonial ||
  mongoose.model("Testimonial", TestimonialSchema);
