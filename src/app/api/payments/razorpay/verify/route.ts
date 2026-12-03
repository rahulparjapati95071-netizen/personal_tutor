import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import { getFirebaseAdminApp } from "@/lib/firebase/admin";
import {
  getPlanAmountPaise,
  getPlanDurationDays,
  getRazorpayCredentials,
  verifyRazorpaySignature,
} from "@/lib/payments/razorpay";

const verifySchema = z.object({
  uid: z.string().min(4).optional(),
  razorpay_order_id: z.string().min(5),
  razorpay_payment_id: z.string().min(5),
  razorpay_signature: z.string().min(10),
  planId: z.enum([
    "student_plus",
    "board_exam_pass",
    "annual_student",
    "basic",
    "pro",
    "premium",
  ]),
  billingCycle: z.enum(["monthly", "annual", "seasonal_90d", "forever"]),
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

    const now = new Date();
    const durationDays = getPlanDurationDays(parsed.data.planId, parsed.data.billingCycle);
    const expiresAt = new Date(
      now.getTime() + durationDays * 24 * 60 * 60 * 1000
    ).toISOString();
    const amountPaise = getPlanAmountPaise(parsed.data.planId, parsed.data.billingCycle) ?? 0;

    // Server-side idempotency & audit persistence via Firebase Admin SDK
    const app = getFirebaseAdminApp();
    let serverPersisted = false;
    if (app) {
      try {
        const db = getFirestore(app);
        const payRef = db.collection("payments").doc(parsed.data.razorpay_payment_id);
        const existingPay = await payRef.get();
        if (!existingPay.exists) {
          await payRef.set({
            paymentId: parsed.data.razorpay_payment_id,
            orderId: parsed.data.razorpay_order_id,
            uid: parsed.data.uid || null,
            planId: parsed.data.planId,
            billingCycle: parsed.data.billingCycle,
            amountPaise,
            currency: "INR",
            status: "captured",
            sandboxMode,
            verifiedAt: now.toISOString(),
            expiresAt,
          });
        }
        if (parsed.data.uid) {
          await db
            .collection("users")
            .doc(parsed.data.uid)
            .set(
              {
                subscription: {
                  planId: parsed.data.planId,
                  billingCycle: parsed.data.billingCycle,
                  status: "active",
                  sandboxMode,
                  razorpayOrderId: parsed.data.razorpay_order_id,
                  razorpayPaymentId: parsed.data.razorpay_payment_id,
                  startedAt: now.toISOString(),
                  expiresAt,
                },
                updatedAt: now.toISOString(),
              },
              { merge: true }
            );
        }
        serverPersisted = true;
      } catch {
        serverPersisted = false;
      }
    }

    return NextResponse.json({
      verified: true,
      serverPersisted,
      sandboxMode,
      planId: parsed.data.planId,
      billingCycle: parsed.data.billingCycle,
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      verifiedAt: now.toISOString(),
      expiresAt,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify payment right now. Please try again." },
      { status: 500 }
    );
  }
}
