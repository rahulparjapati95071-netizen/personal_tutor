import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getRazorpayCredentials,
  verifyRazorpaySignature,
} from "@/lib/payments/razorpay";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(5),
  razorpay_payment_id: z.string().min(5),
  razorpay_signature: z.string().min(10),
  planId: z.enum(["basic", "pro", "premium"]),
  billingCycle: z.enum(["monthly", "annual"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Incomplete payment verification payload." },
        { status: 400 }
      );
    }

    const { keySecret, configured, sandboxMode } = getRazorpayCredentials();
    if (!configured) {
      return NextResponse.json(
        { error: "Razorpay verification is not configured on the server." },
        { status: 503 }
      );
    }

    const isValid = verifyRazorpaySignature({
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
      secret: keySecret,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Payment signature verification failed. Please contact support if charged." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      verified: true,
      sandboxMode,
      planId: parsed.data.planId,
      billingCycle: parsed.data.billingCycle,
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      verifiedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify payment right now. Please try again." },
      { status: 500 }
    );
  }
}
