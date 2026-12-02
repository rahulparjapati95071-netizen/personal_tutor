import React from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/landing/hero-section";
import { ProblemSolutionSection } from "@/components/landing/problem-solution-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { InteractivePreviewSection } from "@/components/landing/interactive-preview-section";
import { BenefitsSubjectsSection } from "@/components/landing/benefits-subjects-section";
import { PricingSection } from "@/components/landing/pricing-section";
import { FaqFinalCtaSection } from "@/components/landing/faq-final-cta-section";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <ProblemSolutionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <InteractivePreviewSection />
        <BenefitsSubjectsSection />
        <PricingSection />
        <FaqFinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
