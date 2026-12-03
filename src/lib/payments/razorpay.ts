import crypto from "node:crypto";
import Razorpay from "razorpay";
import {
  cbseLaunchPlans,
  pricingPlans,
  type CbseLaunchPlan,
  type PricingPlan,
} from "@/config/pricing";

export type PaidPlanId =
  | "student_plus"
  | "board_exam_pass"
  | "annual_student"
  | "basic"
  | "pro"
  | "premium";

export type BillingCycle = "monthly" | "annual" | "seasonal_90d" | "forever";

export function getRazorpayCredentials() {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || keySecret;
  return {
    keyId,
    keySecret,
    webhookSecret,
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

export function getPaidPlanConfig(
  planId: PaidPlanId
): PricingPlan | CbseLaunchPlan | undefined {
  return (
    cbseLaunchPlans.find((p) => p.id === planId) ??
    pricingPlans.find((p) => p.id === planId)
  );
}

/**
 * Always compute the INR amount in paise on the server from trusted plan config.
 */
export function getPlanAmountPaise(
  planId: PaidPlanId,
  billingCycle: BillingCycle
): number | null {
  const launch = cbseLaunchPlans.find((p) => p.id === planId);
  if (launch) {
    return launch.priceInr > 0 ? launch.priceInr * 100 : null;
  }
  const legacy = pricingPlans.find((p) => p.id === planId);
  if (!legacy) return null;
  const inr = billingCycle === "annual" ? legacy.annualInr : legacy.monthlyInr;
  if (inr <= 0) return null;
  return inr * 100;
}

export function getPlanDurationDays(
  planId: PaidPlanId,
  billingCycle: BillingCycle
): number {
  const launch = cbseLaunchPlans.find((p) => p.id === planId);
  if (launch?.durationDays) return launch.durationDays;
  return billingCycle === "annual" ? 365 : 30;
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

/**
 * Verifies Razorpay webhook HMAC-SHA256 signature against the raw JSON body.
 */
export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
  webhookSecret: string;
}): boolean {
  if (!params.rawBody || !params.signature || !params.webhookSecret) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", params.webhookSecret)
    .update(params.rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(params.signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
