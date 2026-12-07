import mongoose from "mongoose";

export const ADMIN_MODULES = [
  "dashboard",
  "banners",
  "pages",
  "counters",
  "works",
  "events",
  "moments",
  "team",
  "advisory",
  "members",
  "associates",
  "awards",
  "gallery",
  "videos",
  "instagram",
  "blogs",
  "testimonials",
  "faqs",
  "vendors",
  "enquiries",
  "payments",
  "settings",
  "users",
];

const AdminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: "" },
    role: {
      type: String,
      enum: ["super_admin", "admin", "editor"],
      default: "editor",
    },
    permissions: {
      type: Map,
      of: Boolean,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AdminUserSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject({ flattenMaps: true });
  delete obj.password;
  return obj;
};

export default mongoose.models.AdminUser ||
  mongoose.model("AdminUser", AdminUserSchema);
