import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of use and transparent educational guidelines for ${brandConfig.name}.`,
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Terms of Use
        </h1>
        <p className="mt-3 text-sm text-[var(--text-muted)]">
          Last updated for {brandConfig.name} Foundation Release
        </p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              1. Educational Assistance Scope
            </h2>
            <p className="mt-2">
              {brandConfig.name} is an independent AI study assistant designed for CBSE Class 9 and Class 10 students. It is not affiliated with CBSE or NCERT and does not guarantee specific examination marks or ranks.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              2. AI Limitations
            </h2>
            <p className="mt-2">
              AI explanations can occasionally contain mistakes. Students should verify key definitions, formulas, and diagrams against their official textbooks and school teachers&apos; guidance.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              3. Transparent Subscriptions &amp; Cancellation
            </h2>
            <p className="mt-2">
              Paid plans are optional and will always display clear pricing and usage limits prior to checkout, with straightforward cancellation available inside Account Settings.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
