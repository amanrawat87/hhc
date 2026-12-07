import mongoose from "mongoose";

const BlogCommentSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    blogPostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BlogPost",
      index: true,
    },
    blogLegacyId: { type: Number, index: true },
    blogSlug: { type: String, default: "", index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    message: { type: String, required: true, trim: true },
    commentDate: { type: Date, default: Date.now },
    reply: { type: String, default: "" },
    replyDate: { type: Date, default: null },
    sort: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.BlogComment ||
  mongoose.model("BlogComment", BlogCommentSchema);
