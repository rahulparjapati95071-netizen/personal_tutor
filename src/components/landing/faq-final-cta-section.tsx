"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { landingContent } from "@/content/landing";
import { Accordion } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FaqFinalCtaSection() {
  const { language } = useLanguage();
  const faq = landingContent.faq;
  const cta = landingContent.finalCta;

  return (
    <>
      {/* Section 9: FAQ */}
      <section
        id="faq"
        className="scroll-mt-20 border-b border-[var(--border-default)] bg-[var(--bg-surface)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              {faq.eyebrow[language]}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-hindi-safe">
              {faq.heading[language]}
            </h2>
          </div>

          <Accordion items={faq.items[language]} className="mt-10" />
        </div>
      </section>

      {/* Section 10: Final CTA */}
      <section className="bg-[var(--bg-main)] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-primary)]/20 bg-[var(--bg-surface)] px-6 py-12 text-center shadow-[var(--shadow-md)] sm:px-12 sm:py-14">
            <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl font-hindi-safe">
              {cta.heading[language]}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-[var(--text-secondary)] font-hindi-safe">
              {cta.subtext[language]}
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ variant: "primary", size: "lg" }),
                  "w-full sm:w-auto font-hindi-safe"
                )}
              >
                <span>{cta.button[language]}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
