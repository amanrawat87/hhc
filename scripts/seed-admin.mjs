import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { loadLocalEnv } from "./_env.mjs";

loadLocalEnv();

const ADMIN_MODULES = [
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

async function run() {
  const uri = (process.env.MONGO_URI || process.env.MONGODB_URI || "").trim();
  const name = process.env.ADMIN_SEED_NAME?.trim() || "HHC Super Admin";
  const email = process.env.ADMIN_SEED_EMAIL?.trim()?.toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD;

  if (!uri || uri.includes("replace_with")) {
    console.error("Error: Set a valid MONGO_URI in .env.local before seeding.");
    process.exit(1);
  }
  if (!email || email === "admin@example.com") {
    console.error(
      "Error: Set ADMIN_SEED_EMAIL in .env.local to your new admin email address."
    );
    process.exit(1);
  }
  if (
    !password ||
    password.includes("ReplaceWith") ||
    password.length < 10
  ) {
    console.error(
      "Error: Set ADMIN_SEED_PASSWORD in .env.local (minimum 10 characters, non-placeholder)."
    );
    process.exit(1);
  }

  await mongoose.connect(uri, {
    dbName: "hhc_modern",
    serverSelectionTimeoutMS: 8000,
  });

  const AdminUserSchema = new mongoose.Schema(
    {
      name: String,
      email: { type: String, unique: true, lowercase: true },
      password: String,
      role: String,
      permissions: { type: Map, of: Boolean },
      status: String,
      tokenVersion: { type: Number, default: 0 },
    },
    { timestamps: true }
  );

  const AdminUser =
    mongoose.models.AdminUser || mongoose.model("AdminUser", AdminUserSchema);

  const passwordHash = await bcrypt.hash(password, 12);
  const fullPermissions = Object.fromEntries(
    ADMIN_MODULES.map((mod) => [mod, true])
  );

  const existing = await AdminUser.findOne({ email });
  if (existing) {
    existing.name = name;
    existing.password = passwordHash;
    existing.role = "super_admin";
    existing.permissions = fullPermissions;
    existing.status = "active";
    existing.tokenVersion = (existing.tokenVersion ?? 0) + 1;
    await existing.save();
    console.log(`Updated existing super_admin account: ${email}`);
  } else {
    await AdminUser.create({
      name,
      email,
      password: passwordHash,
      role: "super_admin",
      permissions: fullPermissions,
      status: "active",
      tokenVersion: 0,
    });
    console.log(`Created new super_admin account: ${email}`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Failed to seed admin user:", err.message);
  process.exit(1);
});
