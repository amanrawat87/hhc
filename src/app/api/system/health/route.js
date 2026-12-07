import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  const configured = isDatabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      ok: true,
      service: "hhc-next",
      databaseConfigured: false,
      databaseStatus: "unconfigured",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    await connectDB();
    return NextResponse.json({
      ok: true,
      service: "hhc-next",
      databaseConfigured: true,
      databaseStatus:
        mongoose.connection.readyState === 1 ? "connected" : "connecting",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        service: "hhc-next",
        databaseConfigured: true,
        databaseStatus: "error",
        error: "Database connection failed",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
