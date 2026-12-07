import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import PageView from "@/models/PageView";

export async function POST(request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ ok: true });
    }
    const body = await request.json().catch(() => ({}));
    const rawPath = String(body?.path || "/").slice(0, 200);
    const referrer = String(body?.referrer || "").slice(0, 300);
    const dayBucket = new Date().toISOString().slice(0, 10);

    await connectDB();
    await PageView.create({ path: rawPath, referrer, dayBucket });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
