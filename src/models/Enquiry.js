import mongoose from "mongoose";

const EnquirySchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    sourceType: {
      type: String,
      enum: [
        "contact",
        "footer",
        "member_registration",
        "vendor_registration",
        "student_membership",
        "masterclass",
        "hhcrun",
        "digital_marketing_masterclass",
        "feedback",
        "career",
      ],
      default: "contact",
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true },
    company: { type: String, default: "" },
    designation: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    subject: { type: String, default: "" },
    message: { type: String, default: "" },
    attachmentUrl: { type: String, default: "" },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      enum: ["new", "contacted", "resolved", "archived"],
      default: "new",
      index: true,
    },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Enquiry ||
  mongoose.model("Enquiry", EnquirySchema);
