import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${brandConfig.name} protects student data, learning history, and parental consent.`,
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-[var(--text-muted)]">
          Applies to {brandConfig.name} • Privacy-first student data standard
        </p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              1. Student Data Protection
            </h2>
            <p className="mt-2">
              {brandConfig.name} treats all student profiles, quiz attempts, and AI learning sessions as sensitive educational records. Student conversations are never sold or used for advertising personalization.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              2. Parental Consent &amp; Under-18 Safeguards
            </h2>
            <p className="mt-2">
              Before collecting personal information from learners under 18, account onboarding is designed to require verifiable parental or guardian consent in alignment with India&apos;s Digital Personal Data Protection (DPDP) framework.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              3. Control Over Learning History
            </h2>
            <p className="mt-2">
              Students and parents can inspect, export, or delete saved learning sessions and study notes once persistent accounts are active. For questions, write to{" "}
              <a
                href={`mailto:${brandConfig.supportEmail}`}
                className="font-medium text-[var(--color-primary)] underline"
              >
                {brandConfig.supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
