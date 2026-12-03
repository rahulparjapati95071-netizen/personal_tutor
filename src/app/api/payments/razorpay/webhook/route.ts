import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { getFirebaseAdminApp } from "@/lib/firebase/admin";
import {
  getPlanDurationDays,
  getRazorpayCredentials,
  verifyRazorpayWebhookSignature,
  type BillingCycle,
  type PaidPlanId,
} from "@/lib/payments/razorpay";

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature") || "";
  const rawBody = await request.text();
  const { webhookSecret, sandboxMode } = getRazorpayCredentials();

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Razorpay webhook secret not configured." },
      { status: 503 }
    );
  }

  const valid = verifyRazorpayWebhookSignature({
    rawBody,
    signature,
    webhookSecret,
  });

  if (!valid) {
    return NextResponse.json({ error: "Invalid Razorpay webhook signature." }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            status?: string;
            notes?: { uid?: string; planId?: PaidPlanId; billingCycle?: BillingCycle };
          };
        };
      };
    };

    const payment = event.payload?.payment?.entity;
    const app = getFirebaseAdminApp();
    if (app && payment?.id) {
      const db = getFirestore(app);
      const now = new Date();
      const uid = payment.notes?.uid;
      const planId = payment.notes?.planId;
      const billingCycle = payment.notes?.billingCycle || "monthly";

      if (event.event === "payment.captured" && uid && planId) {
        const payRef = db.collection("payments").doc(payment.id);
        const snap = await payRef.get();
        if (!snap.exists) {
          const days = getPlanDurationDays(planId, billingCycle);
          const expiresAt = new Date(
            now.getTime() + days * 24 * 60 * 60 * 1000
          ).toISOString();

          await payRef.set({
            paymentId: payment.id,
            orderId: payment.order_id || null,
            uid,
            planId,
            billingCycle,
            amountPaise: payment.amount || 0,
            currency: "INR",
            status: "captured",
            sandboxMode,
            source: "webhook",
            verifiedAt: now.toISOString(),
            expiresAt,
          });

          await db
            .collection("users")
            .doc(uid)
            .set(
              {
                subscription: {
                  planId,
                  billingCycle,
                  status: "active",
                  sandboxMode,
                  razorpayOrderId: payment.order_id,
                  razorpayPaymentId: payment.id,
                  startedAt: now.toISOString(),
                  expiresAt,
                },
                updatedAt: now.toISOString(),
              },
              { merge: true }
            );
        }
      } else if (event.event === "payment.failed") {
        await db.collection("payments").doc(payment.id).set(
          {
            paymentId: payment.id,
            orderId: payment.order_id || null,
            uid: uid || null,
            planId: planId || null,
            amountPaise: payment.amount || 0,
            status: "failed",
            source: "webhook",
            updatedAt: now.toISOString(),
          },
          { merge: true }
        );
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Malformed webhook payload." }, { status: 400 });
  }
}
