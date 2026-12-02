import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { getPlanAmountPaise, verifyRazorpaySignature } from "@/lib/payments/razorpay";

describe("Razorpay Server-Side Payment Helpers", () => {
  it("computes exact INR amounts in paise strictly from trusted plan config", () => {
    expect(getPlanAmountPaise("basic", "monthly")).toBe(19900);
    expect(getPlanAmountPaise("pro", "monthly")).toBe(39900);
    expect(getPlanAmountPaise("premium", "annual")).toBe(699000);
  });

  it("verifies genuine HMAC-SHA256 Razorpay signatures and rejects tampered ones", () => {
    const secret = "test_secret_key";
    const orderId = "order_test_12345";
    const paymentId = "pay_test_67890";
    const validSignature = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpaySignature({
        orderId,
        paymentId,
        signature: validSignature,
        secret,
      })
    ).toBe(true);

    expect(
      verifyRazorpaySignature({
        orderId,
        paymentId,
        signature: "0".repeat(validSignature.length),
        secret,
      })
    ).toBe(false);
  });
});
