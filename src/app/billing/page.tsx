"use client";

import React, { Suspense, useState } from "react";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { pricingPlans } from "@/config/pricing";
import {
  activateStudentSubscription,
  cancelStudentSubscription,
} from "@/lib/database/student-service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, cb: () => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckoutInstance;
  }
}

function BillingContent() {
  const searchParams = useSearchParams();
  const { user, profile, refreshProfile } = useAuth();
  const { language } = useLanguage();

  const initialPlanParam = searchParams.get("plan");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [consentChecked, setConsentChecked] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (!profile || !user) return null;

  const currentPlanId = profile.subscription?.planId ?? "free";
  const isSandbox =
    (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "").startsWith("rzp_test_");

  async function handleUpgrade(planId: "basic" | "pro" | "premium") {
    if (!user || !profile) return;
    setFeedback(null);

    if (!consentChecked) {
      setFeedback({
        type: "error",
        text: "Please tick the checkout consent box below before continuing to payment.",
      });
      return;
    }

    if (!scriptLoaded || typeof window.Razorpay === "undefined") {
      setFeedback({
        type: "error",
        text: "Razorpay checkout script is still loading. Please try again in a second.",
      });
      return;
    }

    setProcessingPlan(planId);
    try {
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          billingCycle,
          uid: user.uid,
          consentAccepted: true,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setFeedback({
          type: "error",
          text: orderData.error || "Could not create Razorpay order.",
        });
        setProcessingPlan(null);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "VIDYAAI",
        description: `${orderData.planName} Plan (${billingCycle})`,
        order_id: orderData.orderId,
        prefill: {
          name: profile.name || "Student",
          email: profile.email || "",
        },
        theme: {
          color: "#4F46E5",
        },
        modal: {
          ondismiss: () => {
            setProcessingPlan(null);
          },
        },
        handler: async (response: RazorpayResponse) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                planId,
                billingCycle,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              setFeedback({
                type: "error",
                text: verifyData.error || "Payment verification failed.",
              });
              return;
            }

            await activateStudentSubscription({
              uid: user.uid,
              planId,
              billingCycle,
              sandboxMode: Boolean(verifyData.sandboxMode),
              orderId: verifyData.orderId,
              paymentId: verifyData.paymentId,
            });
            await refreshProfile();
            setFeedback({
              type: "success",
              text: `Payment verified! Your ${orderData.planName} plan (${billingCycle}) is now active.`,
            });
          } catch {
            setFeedback({
              type: "error",
              text: "Payment went through, but saving subscription status failed. Please refresh.",
            });
          } finally {
            setProcessingPlan(null);
          }
        },
      });

      rzp.on("payment.failed", () => {
        setFeedback({
          type: "error",
          text: "Payment did not complete. No active subscription changes were made.",
        });
        setProcessingPlan(null);
      });

      rzp.open();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while starting checkout. Please retry.",
      });
      setProcessingPlan(null);
    }
  }

  async function handleCancelSubscription() {
    if (!user) return;
    setCancelling(true);
    setFeedback(null);
    try {
      await cancelStudentSubscription(user.uid);
      await refreshProfile();
      setFeedback({
        type: "success",
        text: "Your subscription has been cancelled and switched back to the Free plan.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Unable to cancel right now. Please try again.",
      });
    } finally {
      setCancelling(false);
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />

      <div className="space-y-6">
        {/* Current Subscription Summary */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <CreditCard className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>Subscription &amp; Billing</span>
                </CardTitle>
                <CardDescription className="mt-1">
                  Transparent plan limits and easy cancellation anytime.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isSandbox && <Badge variant="warning">Razorpay Test / Sandbox Mode</Badge>}
                <Badge variant="primary">Current Plan: {currentPlanId.toUpperCase()}</Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {profile.subscription?.razorpayPaymentId && (
              <p className="text-xs text-[var(--text-muted)]">
                Latest payment ID:{" "}
                <code className="font-mono">{profile.subscription.razorpayPaymentId}</code>
              </p>
            )}

            {currentPlanId !== "free" && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4">
                <p className="text-sm text-[var(--text-secondary)]">
                  Want to pause or downgrade? You can switch back to the Free plan immediately.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={cancelling}
                  onClick={handleCancelSubscription}
                >
                  {cancelling && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Cancel Subscription</span>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={cn(
              "flex items-start gap-2.5 rounded-[var(--radius-md)] border p-4 text-sm text-[var(--text-primary)]",
              feedback.type === "success"
                ? "border-[var(--color-success)]/30 bg-[var(--color-success-soft)]"
                : "border-[var(--color-error)]/30 bg-[var(--color-error-soft)]"
            )}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Billing Cycle + Explicit Consent */}
        <div className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-start gap-2.5 text-sm text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
            />
            <span>
              <ShieldCheck className="mr-1 inline h-4 w-4 text-[var(--color-success)]" />
              I confirm student/parent consent to test or activate the selected plan via Razorpay
              {isSandbox ? " (Sandbox Test Mode — no real money charged)" : ""}.
            </span>
          </label>

          <div className="inline-flex w-fit shrink-0 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-1">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={cn(
                "min-h-[36px] rounded-[var(--radius-sm)] px-3 text-xs font-medium cursor-pointer",
                billingCycle === "monthly"
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--text-secondary)]"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={cn(
                "min-h-[36px] rounded-[var(--radius-sm)] px-3 text-xs font-medium cursor-pointer",
                billingCycle === "annual"
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--text-secondary)]"
              )}
            >
              Annual
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pricingPlans.map((plan) => {
            const price = billingCycle === "monthly" ? plan.monthlyInr : plan.annualInr;
            const isCurrent = currentPlanId === plan.id;
            const isPreselected = initialPlanParam === plan.id;

            return (
              <Card
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between",
                  (isCurrent || isPreselected || plan.highlighted) &&
                    "border-[var(--color-primary)]"
                )}
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg font-hindi-safe">
                      {plan.name[language]}
                    </CardTitle>
                    {isCurrent && <Badge variant="success">Active</Badge>}
                  </div>
                  <p className="text-2xl font-bold text-[var(--text-primary)]">
                    {price === 0 ? "₹0" : `₹${price}`}
                    <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">
                      {price === 0 ? "Forever" : billingCycle === "monthly" ? "/ mo" : "/ yr"}
                    </span>
                  </p>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col justify-between space-y-5">
                  <ul className="space-y-2">
                    {plan.features[language].map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                          aria-hidden="true"
                        />
                        <span className="text-[var(--text-secondary)] font-hindi-safe">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.id === "free" ? (
                    <Button type="button" variant="outline" disabled className="w-full">
                      {isCurrent ? "Current Plan" : "Default Free Tier"}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant={plan.highlighted ? "primary" : "outline"}
                      disabled={isCurrent || processingPlan !== null}
                      onClick={() => handleUpgrade(plan.id as "basic" | "pro" | "premium")}
                      className="w-full"
                    >
                      {processingPlan === plan.id && (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      )}
                      <span>
                        {isCurrent ? "Current Plan" : `Pay ₹${price} (Razorpay)`}
                      </span>
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default function BillingPage() {
  return (
    <AppShell title="Subscription & Billing">
      <Suspense fallback={<div className="min-h-[200px]" />}>
        <BillingContent />
      </Suspense>
    </AppShell>
  );
}
