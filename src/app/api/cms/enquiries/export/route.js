import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sanitizeCsvCell } from "@/lib/sanitize";
import Enquiry from "@/models/Enquiry";

export async function GET(request) {
  const auth = await requirePermission(request, "enquiries");
  if (auth.error) return auth.error;

  await connectDB();
  const { searchParams } = new URL(request.url);
  const sourceType = (searchParams.get("sourceType") || "").trim();
  const status = (searchParams.get("status") || "").trim();

  const filter = {};
  if (sourceType && sourceType !== "all") filter.sourceType = sourceType;
  if (status && status !== "all") filter.status = status;

  const rows = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(5000).lean();

  const headers = [
    "Date",
    "Source",
    "Name",
    "Email",
    "Phone",
    "Company",
    "Designation",
    "City",
    "Message",
    "Status",
  ];

  const lines = [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((r) =>
      [
        r.createdAt ? new Date(r.createdAt).toISOString() : "",
        r.sourceType || "",
        r.name || "",
        r.email || "",
        r.phone || "",
        r.company || "",
        r.designation || "",
        r.city || "",
        r.message || "",
        r.status || "",
      ]
        .map(sanitizeCsvCell)
        .join(",")
    ),
  ];

  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hhc-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
