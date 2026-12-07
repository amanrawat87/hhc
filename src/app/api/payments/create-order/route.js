import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay";
import Enquiry from "@/models/Enquiry";
import GlobalSetting from "@/models/GlobalSetting";
import MembershipPlan from "@/models/MembershipPlan";
import PaymentOrder from "@/models/PaymentOrder";
import { logError } from "@/lib/logger";

const createOrderSchema = z.object({
  planSlug: z.string().trim().min(1, "Plan selection is required."),
  customer: z.object({
    name: z.string().trim().min(2, "Full name is required.").max(120),
    firstName: z.string().trim().max(80).optional().default(""),
    lastName: z.string().trim().max(80).optional().default(""),
    email: z.string().trim().email("Valid email is required.").max(160),
    phone: z.string().trim().min(7, "Phone number is required.").max(25),
    dob: z.string().trim().max(30).optional().default(""),
    anniversary: z.string().trim().max(30).optional().default(""),
    companyType: z.string().trim().max(80).optional().default(""),
    company: z.string().trim().max(160).optional().default(""),
    designation: z.string().trim().max(120).optional().default(""),
    businessDescription: z.string().trim().max(1000).optional().default(""),
    businessShare: z.string().trim().max(80).optional().default(""),
    membershipCategory: z.string().trim().max(120).optional().default(""),
    readyAsMember: z.boolean().optional().default(false),
    city: z.string().trim().max(100).optional().default(""),
    notes: z.string().trim().max(1000).optional().default(""),
  }),
});

const CATEGORY_TO_ENQUIRY_SOURCE = {
  hotelier: "member_registration",
  vendor: "vendor_registration",
  student: "student_membership",
  masterclass: "digital_marketing_masterclass",
  hhcrun: "hhcrun",
  sponsorship: "hhcrun",
};

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `pay_order:${ip}`,
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many payment attempts. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    await connectDB();
    const [plan, setting] = await Promise.all([
      MembershipPlan.findOne({ slug: parsed.data.planSlug, status: "active" }),
      GlobalSetting.findOne({ key: "default" }).select("payments").lean(),
    ]);

    if (!plan) {
      return NextResponse.json(
        { error: "Selected membership/event plan was not found." },
        { status: 404 }
      );
    }

    const globalEnabled = setting?.payments?.razorpayEnabled ?? true;
    if (!globalEnabled || !plan.razorpayEnabled || !isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay online payment keys are not configured yet. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local or submit as an enquiry.",
          razorpayNotConfigured: true,
        },
        { status: 503 }
      );
    }

    if (!plan.amountInPaise || plan.amountInPaise <= 0) {
      return NextResponse.json(
        { error: "This plan does not require payment." },
        { status: 400 }
      );
    }

    const receipt = `hhc_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
    const razorpay = getRazorpayClient();

    const rzpOrder = await razorpay.orders.create({
      amount: plan.amountInPaise,
      currency: plan.currency || "INR",
      receipt,
      notes: {
        planSlug: plan.slug,
        planName: plan.name,
        customerEmail: parsed.data.customer.email,
      },
    });

    const enquiry = await Enquiry.create({
      sourceType: CATEGORY_TO_ENQUIRY_SOURCE[plan.category] || "member_registration",
      name: parsed.data.customer.name,
      email: parsed.data.customer.email,
      phone: parsed.data.customer.phone,
      company: parsed.data.customer.company,
      designation: parsed.data.customer.designation,
      city: parsed.data.customer.city,
      subject: `Plan Order: ${plan.name}`,
      message: parsed.data.customer.notes,
      meta: {
        planSlug: plan.slug,
        razorpayOrderId: rzpOrder.id,
        firstName: parsed.data.customer.firstName,
        lastName: parsed.data.customer.lastName,
        dob: parsed.data.customer.dob,
        anniversary: parsed.data.customer.anniversary,
        companyType: parsed.data.customer.companyType,
        businessDescription: parsed.data.customer.businessDescription,
        businessShare: parsed.data.customer.businessShare,
        membershipCategory: parsed.data.customer.membershipCategory,
        readyAsMember: parsed.data.customer.readyAsMember,
      },
      status: "new",
    });

    await PaymentOrder.create({
      receipt,
      planId: plan._id,
      planSlug: plan.slug,
      planName: plan.name,
      razorpayOrderId: rzpOrder.id,
      amountInPaise: plan.amountInPaise,
      currency: plan.currency || "INR",
      status: "created",
      customer: parsed.data.customer,
      enquiryId: enquiry._id,
    });

    return NextResponse.json(
      {
        orderId: rzpOrder.id,
        receipt,
        amountInPaise: plan.amountInPaise,
        currency: plan.currency || "INR",
        planName: plan.name,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
      { status: 201 }
    );
  } catch (error) {
    logError("api/payments/create-order", error);
    return NextResponse.json(
      { error: error?.message || "Failed to initialize Razorpay order." },
      { status: 500 }
    );
  }
}
