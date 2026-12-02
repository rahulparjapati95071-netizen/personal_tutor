"use client";

import React from "react";
import Link from "next/link";
import { brandConfig } from "@/config/brand";
import { footerColumns } from "@/config/navigation";
import { useLanguage } from "@/components/providers/language-provider";
import { BrandLogo } from "@/components/ui/brand-logo";

const footerCopy = {
  headings: {
    product: { en: "Product", hi: "प्रोडक्ट", hinglish: "Product" },
    resources: { en: "Learning", hi: "लर्निंग", hinglish: "Learning" },
    legal: { en: "Trust & Legal", hi: "नियम व सहायता", hinglish: "Trust & Legal" },
  },
  disclaimer: {
    en: "Independent AI study assistant aligned to NCERT/CBSE Class 9 & 10 topics. Not officially affiliated with CBSE. AI explanations should be reviewed alongside your textbooks.",
    hi: "यह NCERT/CBSE कक्षा 9 और 10 के विषयों के अनुरूप एक स्वतंत्र AI अध्ययन सहायक है। यह आधिकारिक रूप से CBSE से संबद्ध नहीं है।",
    hinglish:
      "NCERT/CBSE Class 9 aur 10 ke topics par aadharit independent AI study assistant. CBSE se officially affiliated nahi hai.",
  },
};

export function Footer() {
  const { language } = useLanguage();
  const currentYear = 2026;

  return (
    <footer className="border-t border-[var(--border-default)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex">
              <BrandLogo />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
              {brandConfig.description[language]}
            </p>
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              Contact:{" "}
              <a
                href={`mailto:${brandConfig.supportEmail}`}
                className="font-medium text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--color-primary)]"
              >
                {brandConfig.supportEmail}
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {footerCopy.headings.product[language]}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {footerColumns.product.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--text-secondary)] hover:text-[var(--color-primary)] transition-colors font-hindi-safe"
                    >
                      {item.label[language]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {footerCopy.headings.resources[language]}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {footerColumns.resources.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--text-secondary)] hover:text-[var(--color-primary)] transition-colors font-hindi-safe"
                    >
                      {item.label[language]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                {footerCopy.headings.legal[language]}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {footerColumns.legal.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[var(--text-secondary)] hover:text-[var(--color-primary)] transition-colors font-hindi-safe"
                    >
                      {item.label[language]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border-default)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl leading-relaxed font-hindi-safe">
            {footerCopy.disclaimer[language]}
          </p>
          <p className="shrink-0">
            &copy; {currentYear} {brandConfig.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
