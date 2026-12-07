import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { isUploadFile, uploadFile } from "@/lib/upload";
import { logError } from "@/lib/logger";

export async function POST(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general");
    const allowPdf = String(formData.get("allowPdf") || "false") === "true";

    if (!isUploadFile(file)) {
      return NextResponse.json(
        { error: "Valid file field is required." },
        { status: 400 }
      );
    }

    const uploaded = await uploadFile(file, folder, { allowPdf });
    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    logError("api/upload", error);
    return NextResponse.json(
      { error: error?.message || "Upload failed." },
      { status: 400 }
    );
  }
}
