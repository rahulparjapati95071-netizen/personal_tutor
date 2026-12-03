import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createRazorpayClient,
  getPaidPlanConfig,
  getPlanAmountPaise,
  getRazorpayCredentials,
} from "@/lib/payments/razorpay";

const createOrderSchema = z.object({
  planId: z.enum([
    "student_plus",
    "board_exam_pass",
    "annual_student",
    "basic",
    "pro",
    "premium",
  ]),
  billingCycle: z.enum(["monthly", "annual", "seasonal_90d", "forever"]),
  uid: z.string().min(4),
  consentAccepted: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please select a valid plan and confirm checkout consent." },
        { status: 400 }
      );
    }

    const { keyId, configured, sandboxMode } = getRazorpayCredentials();
    const client = createRazorpayClient();
    if (!configured || !client) {
      return NextResponse.json(
        { error: "Razorpay is not configured on the server yet." },
        { status: 503 }
      );
    }

    const { planId, billingCycle, uid } = parsed.data;
    const amountPaise = getPlanAmountPaise(planId, billingCycle);
    const plan = getPaidPlanConfig(planId);

    if (!amountPaise || !plan) {
      return NextResponse.json(
        { error: "Selected subscription plan was not found." },
        { status: 400 }
      );
    }

    const shortUid = uid.slice(0, 10);
    const receipt = `vidya_${shortUid}_${Date.now()}`.slice(0, 40);

    const order = await client.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        uid,
        planId,
        billingCycle,
      },
    });

    const planName = typeof plan.name === "string" ? plan.name : plan.name.en;

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      sandboxMode,
      planName,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to initiate payment right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
