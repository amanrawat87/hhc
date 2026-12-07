import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { escapeRegex } from "@/lib/sanitize";
import PaymentOrder from "@/models/PaymentOrder";
import { logError } from "@/lib/logger";

export async function GET(request) {
  const auth = await requirePermission(request, "payments");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get("status") || "").trim();
    const search = (searchParams.get("search") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));

    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { receipt: rx },
        { razorpayOrderId: rx },
        { razorpayPaymentId: rx },
        { planName: rx },
        { "customer.name": rx },
        { "customer.email": rx },
      ];
    }

    const [total, items, paidSummary] = await Promise.all([
      PaymentOrder.countDocuments(filter),
      PaymentOrder.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      PaymentOrder.aggregate([
        { $match: { status: "paid" } },
        {
          $group: {
            _id: null,
            totalPaise: { $sum: "$amountInPaise" },
            paidCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    return NextResponse.json({
      items,
      summary: paidSummary[0] || { totalPaise: 0, paidCount: 0 },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logError("cms/payments/GET", error);
    return NextResponse.json({ error: "Failed to load payment orders." }, { status: 500 });
  }
}
