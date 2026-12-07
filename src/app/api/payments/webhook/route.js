import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import PaymentOrder from "@/models/PaymentOrder";
import { logError } from "@/lib/logger";

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload?.event;
    const paymentEntity = payload?.payload?.payment?.entity;
    const orderId =
      paymentEntity?.order_id || payload?.payload?.order?.entity?.id;

    if (!orderId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    await connectDB();

    if (event === "payment.captured" || event === "order.paid") {
      await PaymentOrder.findOneAndUpdate(
        { razorpayOrderId: orderId },
        {
          $set: {
            status: "paid",
            razorpayPaymentId: paymentEntity?.id || "",
            webhookVerifiedAt: new Date(),
            paidAt: new Date(),
          },
        }
      );
    } else if (event === "payment.failed") {
      await PaymentOrder.findOneAndUpdate(
        { razorpayOrderId: orderId, status: { $ne: "paid" } },
        { $set: { status: "failed" } }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    logError("api/payments/webhook", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
