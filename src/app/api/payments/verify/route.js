import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import Enquiry from "@/models/Enquiry";
import PaymentOrder from "@/models/PaymentOrder";
import { logError } from "@/lib/logger";

const verifySchema = z.object({
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Incomplete payment verification payload." },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    const valid = verifyRazorpayPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!valid) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    await connectDB();
    const order = await PaymentOrder.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        $set: {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          status: "paid",
          paidAt: new Date(),
        },
      },
      { new: true }
    );

    if (!order) {
      return NextResponse.json(
        { error: "Matching payment order not found." },
        { status: 404 }
      );
    }

    if (order.enquiryId) {
      await Enquiry.findByIdAndUpdate(order.enquiryId, {
        $set: {
          status: "resolved",
          adminNotes: `Paid via Razorpay (${razorpay_payment_id})`,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      receipt: order.receipt,
      paymentId: razorpay_payment_id,
      planName: order.planName,
      status: order.status,
    });
  } catch (error) {
    logError("api/payments/verify", error);
    return NextResponse.json(
      { error: "Payment verification error." },
      { status: 500 }
    );
  }
}
