"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Target,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { landingContent } from "@/content/landing";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const previewCopy = {
  studentQuestion: {
    en: "I always get confused balancing Mg + O₂ → MgO. Why do we write 2MgO instead of MgO₂?",
    hi: "मुझे Mg + O₂ → MgO को संतुलित करने में हमेशा उलझन होती है। हम MgO₂ के बजाय 2MgO क्यों लिखते हैं?",
    hinglish:
      "Mujhe Mg + O₂ → MgO balance karne mein confusion hota hai. Hum MgO₂ ki jagah 2MgO kyun likhte hain?",
  },
  aiExplanation: {
    en: "Great question! You cannot change a compound's chemical formula—Magnesium has valency +2 and Oxygen has -2, so Magnesium Oxide is always MgO.",
    hi: "बहुत अच्छा सवाल! हम किसी यौगिक का सूत्र नहीं बदल सकते—मैग्नीशियम की संयोजकता +2 और ऑक्सीजन की -2 होती है, इसलिए मैग्नीशियम ऑक्साइड हमेशा MgO होता है।",
    hinglish:
      "Achha sawal hai! Hum formula change nahi kar sakte—Magnesium ki valency +2 aur Oxygen ki -2 hoti hai, isliye formula hamesha MgO rehta hai.",
  },
  aiFollowUp: {
    en: "Instead, we place coefficients in front: 2Mg + O₂ → 2MgO. Quick check: how many Oxygen atoms are on each side now?",
    hi: "संतुलन के लिए आगे गुणांक लगाते हैं: 2Mg + O₂ → 2MgO। अब बताइए, दोनों तरफ़ ऑक्सीजन के कितने परमाणु हैं?",
    hinglish:
      "Balance karne ke liye aage number lagate hain: 2Mg + O₂ → 2MgO. Chhota check: ab dono side kitne Oxygen atoms hain?",
  },
  quizQuestion: {
    en: "Quick Concept Check • Class 10 Science",
    hi: "त्वरित जाँच • कक्षा 10 विज्ञान",
    hinglish: "Quick Concept Check • Class 10 Science",
  },
  progressTitle: {
    en: "Sample Learning Memory",
    hi: "लर्निंग मेमोरी प्रीव्यू",
    hinglish: "Sample Learning Memory",
  },
};

export function HeroSection() {
  const { language } = useLanguage();
  const copy = landingContent.hero;

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-default)] bg-[var(--bg-main)] py-14 sm:py-20 lg:py-24">
      {/* Subtle top indigo glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 h-80 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.12),transparent_70%)]"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="animate-enter lg:col-span-6">
            <Badge variant="primary" className="mb-5 font-hindi-safe">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.badge[language]}</span>
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[52px] lg:leading-[1.12] font-hindi-safe">
              {copy.headline[language]}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg font-hindi-safe">
              {copy.subheadline[language]}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ variant: "primary", size: "lg" }),
                  "w-full sm:w-auto font-hindi-safe"
                )}
              >
                <span>{copy.primaryCta[language]}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/#features"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full sm:w-auto font-hindi-safe"
                )}
              >
                {copy.secondaryCta[language]}
              </Link>
            </div>

            <p className="mt-4 text-xs sm:text-sm text-[var(--text-muted)] font-hindi-safe">
              {copy.trustNote[language]}
            </p>
          </div>

          {/* Right Product Interface Preview */}
          <div className="animate-enter-delay-1 lg:col-span-6">
            <div
              aria-label="Product interface preview showing AI Teacher conversation, learning memory, and practice check"
              className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-lg)]"
            >
              {/* Mock App Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">
                      AI Teacher • Class 10 Science
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Chapter 1: Chemical Reactions &amp; Equations
                    </p>
                  </div>
                </div>
                <Badge variant="primary">Step-by-Step Mode</Badge>
              </div>

              {/* Conversation Stack */}
              <div className="mt-4 space-y-3">
                {/* Student Message */}
                <div className="ml-auto max-w-[90%] rounded-[var(--radius-lg)] rounded-tr-sm bg-[var(--color-primary)] px-4 py-3 text-sm text-white font-hindi-safe">
                  {previewCopy.studentQuestion[language]}
                </div>

                {/* AI Response */}
                <div className="mr-auto max-w-[95%] rounded-[var(--radius-lg)] rounded-tl-sm border border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-3.5 text-sm text-[var(--text-primary)] space-y-2 font-hindi-safe">
                  <p className="leading-relaxed">{previewCopy.aiExplanation[language]}</p>
                  <p className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-xs sm:text-sm font-medium text-[var(--color-primary)]">
                    {previewCopy.aiFollowUp[language]}
                  </p>
                </div>
              </div>

              {/* Bottom Twin Cards: Progress + Quiz Preview */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Learning Progress Preview Card */}
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                      <Target className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                      {previewCopy.progressTitle[language]}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      Sample UI
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">
                    Focus area detected: <span className="font-semibold text-[var(--text-primary)]">Valency &amp; Balancing</span>
                  </p>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--border-default)]">
                    <div className="h-full w-2/3 rounded-full bg-[var(--color-primary)]" />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                    2 of 3 core concepts practiced
                  </p>
                </div>

                {/* Mini Quiz Preview Card */}
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <BookOpen className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                    <span>{previewCopy.quizQuestion[language]}</span>
                  </div>
                  <p className="mt-2 text-xs font-medium text-[var(--text-primary)]">
                    Atoms of Oxygen on each side of{" "}
                    <code className="font-mono text-[11px] text-[var(--color-primary)]">
                      2Mg + O₂ → 2MgO
                    </code>
                    ?
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-success)]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      2 atoms (Balanced)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
