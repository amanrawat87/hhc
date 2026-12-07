import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_UPLOAD_FOLDERS = new Set([
  "banners",
  "pages",
  "events",
  "moments",
  "gallery",
  "videos",
  "blogs",
  "team",
  "advisory",
  "associates",
  "awards",
  "vendors",
  "instagram",
  "works",
  "general",
]);

const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

function detectMagicMime(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }
  // GIF: GIF87a / GIF89a
  if (buffer.subarray(0, 4).toString("ascii") === "GIF8") {
    return "image/gif";
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // AVIF: ....ftypavif or ....ftypavis
  const ftyp = buffer.subarray(4, 12).toString("ascii");
  if (ftyp === "ftypavif" || ftyp === "ftypavis") {
    return "image/avif";
  }
  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }

  return null;
}

function isCloudinaryConfigured() {
  return Boolean(
    process.env.UPLOAD_PROVIDER === "cloudinary" &&
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function isUploadFile(value) {
  return (
    Boolean(value) &&
    typeof value === "object" &&
    typeof value.arrayBuffer === "function" &&
    typeof value.size === "number" &&
    value.size > 0
  );
}

export async function uploadFile(file, folder = "general", options = {}) {
  if (!isUploadFile(file)) {
    throw new Error("No valid file provided.");
  }

  const safeFolder = ALLOWED_UPLOAD_FOLDERS.has(folder) ? folder : "general";
  const allowPdf = Boolean(options.allowPdf);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const detectedMime = detectMagicMime(buffer);
  if (!detectedMime) {
    throw new Error("Unsupported or unrecognized file signature.");
  }
  if (detectedMime === "application/pdf" && !allowPdf) {
    throw new Error("Only image files (JPG, PNG, WebP, GIF, AVIF) are allowed.");
  }

  const maxBytes =
    detectedMime === "application/pdf" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (buffer.length > maxBytes) {
    throw new Error(
      `File exceeds maximum allowed size (${Math.round(maxBytes / 1024 / 1024)} MB).`
    );
  }

  const ext = MIME_TO_EXT[detectedMime];
  const fileName = `${crypto.randomUUID()}.${ext}`;

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `hhc/${safeFolder}`,
          public_id: fileName.replace(`.${ext}`, ""),
          resource_type: detectedMime === "application/pdf" ? "raw" : "image",
        },
        (error, res) => (error ? reject(error) : resolve(res))
      );
      stream.end(buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      mime: detectedMime,
      size: buffer.length,
    };
  }

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const targetDir = path.resolve(uploadsRoot, safeFolder);
  if (!targetDir.startsWith(uploadsRoot)) {
    throw new Error("Invalid upload directory.");
  }

  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, fileName);
  await fs.writeFile(targetPath, buffer);

  return {
    url: `/uploads/${safeFolder}/${fileName}`,
    publicId: `${safeFolder}/${fileName}`,
    mime: detectedMime,
    size: buffer.length,
  };
}

export async function deleteUploadedFile(fileUrl) {
  if (!fileUrl || typeof fileUrl !== "string") return;
  if (!fileUrl.startsWith("/uploads/")) return;

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const relative = fileUrl.slice("/uploads/".length);
  const resolved = path.resolve(uploadsRoot, relative);
  if (!resolved.startsWith(uploadsRoot + path.sep)) return;

  try {
    await fs.unlink(resolved);
  } catch {
    // Ignore missing file on delete
  }
}
