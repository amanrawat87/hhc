import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { isRazorpayConfigured } from "@/lib/razorpay";
import GlobalSetting from "@/models/GlobalSetting";
import MembershipPlan from "@/models/MembershipPlan";
import { logError } from "@/lib/logger";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const category = (searchParams.get("category") || "").trim();

    const filter = { status: "active" };
    if (category && category !== "all") {
      filter.category = category;
    }

    const [plans, setting] = await Promise.all([
      MembershipPlan.find(filter).sort({ sort: 1, amountInPaise: 1 }).lean(),
      GlobalSetting.findOne({ key: "default" }).select("payments").lean(),
    ]);

    const globalEnabled = setting?.payments?.razorpayEnabled ?? true;

    return NextResponse.json({
      items: plans,
      razorpayReady: Boolean(globalEnabled && isRazorpayConfigured()),
    });
  } catch (error) {
    logError("public/plans/GET", error);
    return NextResponse.json(
      { error: "Failed to load membership plans." },
      { status: 500 }
    );
  }
}
