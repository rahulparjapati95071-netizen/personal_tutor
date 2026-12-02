"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { pricingPlans } from "@/config/pricing";
import { useLanguage } from "@/components/providers/language-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PricingSection() {
  const { language } = useLanguage();
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-b border-[var(--border-default)] bg-[var(--bg-main)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              {language === "hi"
                ? "पारदर्शी प्लान"
                : language === "hinglish"
                  ? "Transparent Plans"
                  : "Transparent Pricing"}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-hindi-safe">
              {language === "hi"
                ? "मुफ़्त शुरू करें, ज़रूरत बढ़ने पर अपग्रेड करें।"
                : language === "hinglish"
                  ? "Free start karein, zaroorat padne par upgrade karein."
                  : "Start free, upgrade only when you need more practice."}
            </h2>
          </div>

          {/* Billing Period Switcher */}
          <div
            role="group"
            aria-label="Billing frequency"
            className="inline-flex w-fit items-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
          >
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              aria-pressed={billing === "monthly"}
              className={cn(
                "min-h-[38px] rounded-[var(--radius-sm)] px-3.5 text-sm font-medium transition-colors cursor-pointer",
                billing === "monthly"
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              aria-pressed={billing === "annual"}
              className={cn(
                "min-h-[38px] rounded-[var(--radius-sm)] px-3.5 text-sm font-medium transition-colors cursor-pointer",
                billing === "annual"
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Annual (Save 2 months)
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pricingPlans.map((plan) => {
            const price = billing === "monthly" ? plan.monthlyInr : plan.annualInr;
            const periodLabel =
              price === 0 ? "Forever" : billing === "monthly" ? "/ month" : "/ year";

            return (
              <div
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between rounded-[var(--radius-xl)] border bg-[var(--bg-surface)] p-6 transition-shadow",
                  plan.highlighted
                    ? "border-[var(--color-primary)] shadow-[var(--shadow-md)] ring-1 ring-[var(--color-primary)]/20"
                    : "border-[var(--border-default)] shadow-[var(--shadow-xs)]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[var(--text-primary)] font-hindi-safe">
                      {plan.name[language]}
                    </h3>
                    {plan.badge && (
                      <Badge variant="primary">{plan.badge[language]}</Badge>
                    )}
                  </div>

                  <p className="mt-2 min-h-[44px] text-sm text-[var(--text-secondary)] font-hindi-safe">
                    {plan.summary[language]}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5 border-b border-[var(--border-default)] pb-5">
                    <span className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                      {price === 0 ? "₹0" : `₹${price}`}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {periodLabel}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {plan.features[language].map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                          aria-hidden="true"
                        />
                        <span className="text-[var(--text-secondary)] font-hindi-safe">
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    href={`/signup?plan=${plan.id}`}
                    className={cn(
                      buttonVariants({
                        variant: plan.highlighted ? "primary" : "outline",
                        size: "md",
                      }),
                      "w-full font-hindi-safe"
                    )}
                  >
                    {plan.ctaLabel[language]}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-[var(--text-muted)]">
          All plan limits and pricing are configurable from the Admin Panel. Paid subscriptions will activate only after payment gateway integration and explicit student/parent consent.
        </p>
      </div>
    </section>
  );
}
