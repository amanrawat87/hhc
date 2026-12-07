import mongoose from "mongoose";

const cached = globalThis.__hhcMongoose || { conn: null, promise: null };
globalThis.__hhcMongoose = cached;

function resolveMongoUri() {
  return (process.env.MONGO_URI || process.env.MONGODB_URI || "").trim();
}

export function isDatabaseConfigured() {
  const uri = resolveMongoUri();
  return Boolean(
    uri &&
      !uri.includes("replace_with") &&
      (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"))
  );
}

export async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = resolveMongoUri();
  if (!isDatabaseConfigured()) {
    throw new Error(
      "MONGO_URI is not configured in .env.local. Create a fresh MongoDB database and set MONGO_URI."
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        dbName: "hhc_modern",
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
        bufferCommands: false,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
