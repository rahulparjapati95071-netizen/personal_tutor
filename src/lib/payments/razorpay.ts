import crypto from "node:crypto";
import Razorpay from "razorpay";
import { pricingPlans, type PricingPlan } from "@/config/pricing";

export type PaidPlanId = "basic" | "pro" | "premium";
export type BillingCycle = "monthly" | "annual";

export function getRazorpayCredentials() {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  return {
    keyId,
    keySecret,
    configured: Boolean(keyId && keySecret),
    sandboxMode: keyId.startsWith("rzp_test_"),
  };
}

export function createRazorpayClient(): Razorpay | null {
  const { keyId, keySecret, configured } = getRazorpayCredentials();
  if (!configured) return null;
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

export function getPaidPlanConfig(planId: PaidPlanId): PricingPlan | undefined {
  return pricingPlans.find((p) => p.id === planId);
}

/**
 * Always compute the INR amount in paise on the server from trusted plan config.
 */
export function getPlanAmountPaise(
  planId: PaidPlanId,
  billingCycle: BillingCycle
): number | null {
  const plan = getPaidPlanConfig(planId);
  if (!plan) return null;
  const inr = billingCycle === "annual" ? plan.annualInr : plan.monthlyInr;
  if (inr <= 0) return null;
  return inr * 100;
}

/**
 * Verifies Razorpay's checkout signature using HMAC-SHA256 and timing-safe comparison.
 */
export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret: string;
}): boolean {
  if (!params.orderId || !params.paymentId || !params.signature || !params.secret) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", params.secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(params.signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
