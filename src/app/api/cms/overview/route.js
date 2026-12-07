import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Member from "@/models/Member";
import Vendor from "@/models/Vendor";
import BlogPost from "@/models/BlogPost";
import Event from "@/models/Event";
import Enquiry from "@/models/Enquiry";
import PaymentOrder from "@/models/PaymentOrder";
import PageView from "@/models/PageView";
import { logError } from "@/lib/logger";

export async function GET(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const [
      membersCount,
      vendorsCount,
      blogsCount,
      eventsCount,
      newEnquiriesCount,
      totalEnquiriesCount,
      paidOrders,
      recentEnquiries,
      recentOrders,
      dailyViews,
    ] = await Promise.all([
      Member.countDocuments({ status: "active" }),
      Vendor.countDocuments({ status: "active" }),
      BlogPost.countDocuments({ status: "active" }),
      Event.countDocuments({ status: "active" }),
      Enquiry.countDocuments({ status: "new" }),
      Enquiry.countDocuments(),
      PaymentOrder.aggregate([
        { $match: { status: "paid" } },
        {
          $group: {
            _id: null,
            revenuePaise: { $sum: "$amountInPaise" },
            count: { $sum: 1 },
          },
        },
      ]),
      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select("name email sourceType status city createdAt")
        .lean(),
      PaymentOrder.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("planName amountInPaise status customer createdAt")
        .lean(),
      PageView.aggregate([
        { $group: { _id: "$dayBucket", views: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $limit: 14 },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return NextResponse.json({
      stats: {
        membersCount,
        vendorsCount,
        blogsCount,
        eventsCount,
        newEnquiriesCount,
        totalEnquiriesCount,
        paidRevenuePaise: paidOrders[0]?.revenuePaise || 0,
        paidOrdersCount: paidOrders[0]?.count || 0,
      },
      recentEnquiries,
      recentOrders,
      dailyViews: dailyViews.map((d) => ({ day: d._id, views: d.views })),
    });
  } catch (error) {
    logError("cms/overview/GET", error);
    return NextResponse.json(
      { error: "Failed to load dashboard overview." },
      { status: 500 }
    );
  }
}
