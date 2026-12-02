"use client";

import React, { useState } from "react";
import { CheckCircle2, HelpCircle, MessageSquare, RotateCcw, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import type { LanguageCode } from "@/config/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DemoScenario {
  id: "science" | "math";
  label: Record<LanguageCode, string>;
  chapter: string;
  studentQuestion: Record<LanguageCode, string>;
  aiExplanation: Record<LanguageCode, string>;
  followUpPrompt: Record<LanguageCode, string>;
  followUpAnswer: Record<LanguageCode, string>;
  practiceQuestion: Record<LanguageCode, string>;
  options: { id: string; text: string }[];
  correctOptionId: string;
  feedbackCorrect: Record<LanguageCode, string>;
  feedbackRetry: Record<LanguageCode, string>;
}

const scenarios: DemoScenario[] = [
  {
    id: "science",
    label: {
      en: "Class 10 Science • Chemical Valency",
      hi: "कक्षा 10 विज्ञान • संयोजकता",
      hinglish: "Class 10 Science • Valency",
    },
    chapter: "Ch 1: Chemical Reactions & Equations",
    studentQuestion: {
      en: "How do I find the formula of Aluminium Oxide without memorizing it?",
      hi: "बिना रटे एल्युमिनियम ऑक्साइड (Aluminium Oxide) का रासायनिक सूत्र कैसे निकालें?",
      hinglish: "Bina ratta maare Aluminium Oxide ka formula kaise banate hain?",
    },
    aiExplanation: {
      en: "Use the criss-cross valency method: Aluminium (Al) has valency +3, and Oxygen (O) has valency -2. Swap the magnitudes to get Al₂O₃.",
      hi: "क्रिस-क्रॉस संयोजकता नियम अपनाएँ: एल्युमिनियम (Al) की संयोजकता +3 और ऑक्सीजन (O) की -2 होती है। संख्याओं को आपस में बदलने पर Al₂O₃ मिलता है।",
      hinglish:
        "Criss-cross method use karein: Aluminium (Al) ki valency +3 hoti hai aur Oxygen (O) ki -2. Numbers cross karne par Al₂O₃ banta hai.",
    },
    followUpPrompt: {
      en: "Why is Aluminium's valency +3?",
      hi: "एल्युमिनियम की संयोजकता +3 क्यों होती है?",
      hinglish: "Aluminium ki valency +3 kyun hoti hai?",
    },
    followUpAnswer: {
      en: "Aluminium has atomic number 13, so its electronic configuration is 2, 8, 3. Losing 3 outer electrons gives it a stable octet—making its valency +3.",
      hi: "एल्युमिनियम का परमाणु क्रमांक 13 है, इसलिए इलेक्ट्रॉनिक विन्यास 2, 8, 3 है। बाहरी 3 इलेक्ट्रॉन त्यागने पर अष्टक पूरा होता है, अतः संयोजकता +3 है।",
      hinglish:
        "Aluminium ka atomic number 13 hai, toh electronic configuration 2, 8, 3 hoti hai. Outer shell ke 3 electrons dene se stable octet banta hai, isliye valency +3.",
    },
    practiceQuestion: {
      en: "Using valencies Mg (+2) and Cl (-1), what is the formula of Magnesium Chloride?",
      hi: "Mg (+2) और Cl (-1) की संयोजकता से मैग्नीशियम क्लोराइड का सूत्र क्या होगा?",
      hinglish: "Mg (+2) aur Cl (-1) ki valency se Magnesium Chloride ka formula kya hoga?",
    },
    options: [
      { id: "a", text: "MgCl" },
      { id: "b", text: "Mg₂Cl" },
      { id: "c", text: "MgCl₂" },
      { id: "d", text: "Mg₂Cl₃" },
    ],
    correctOptionId: "c",
    feedbackCorrect: {
      en: "Well done! Crossing +2 from Mg and -1 from Cl gives Mg₁Cl₂, written as MgCl₂.",
      hi: "शाबाश! Mg (+2) और Cl (-1) की संख्या बदलने पर MgCl₂ प्राप्त होता है।",
      hinglish: "Bahut badhiya! Mg (+2) aur Cl (-1) ko cross karne par MgCl₂ banta hai.",
    },
    feedbackRetry: {
      en: "Good attempt—let's check once more: Mg gives 2 to Cl, and Cl gives 1 to Mg, so we write MgCl₂.",
      hi: "अच्छा प्रयास—एक बार फिर देखें: Mg की संयोजकता 2 क्लोरीन के नीचे जाएगी और Cl की 1 Mg के नीचे, इसलिए सूत्र MgCl₂ होगा।",
      hinglish:
        "Achha try hai—ek baar aur dekhein: Mg ka 2 Cl ke niche jayega aur Cl ka 1 Mg ke niche, toh sahi formula MgCl₂ hai.",
    },
  },
  {
    id: "math",
    label: {
      en: "Class 10 Maths • Quadratic Equations",
      hi: "कक्षा 10 गणित • द्विघात समीकरण",
      hinglish: "Class 10 Maths • Quadratic Equations",
    },
    chapter: "Ch 4: Quadratic Equations",
    studentQuestion: {
      en: "How do I know if 2x² - 5x + 3 = 0 has real roots before solving it?",
      hi: "हल किए बिना कैसे जानें कि 2x² - 5x + 3 = 0 के मूल वास्तविक (real) हैं या नहीं?",
      hinglish: "Solve kiye bina kaise pata karein ki 2x² - 5x + 3 = 0 ke real roots hain ya nahi?",
    },
    aiExplanation: {
      en: "Compute the discriminant D = b² - 4ac. Here a = 2, b = -5, c = 3. So D = (-5)² - 4(2)(3) = 25 - 24 = 1. Because D > 0, it has two distinct real roots.",
      hi: "विविक्तकर D = b² - 4ac निकालें। यहाँ a = 2, b = -5, c = 3 है। अतः D = (-5)² - 4(2)(3) = 25 - 24 = 1। चूँकि D > 0 है, इसके दो भिन्न वास्तविक मूल हैं।",
      hinglish:
        "Discriminant D = b² - 4ac check karein. Yahan a = 2, b = -5, c = 3 hai. D = (-5)² - 4(2)(3) = 25 - 24 = 1. Kyunki D > 0 hai, iske do alag real roots honge.",
    },
    followUpPrompt: {
      en: "What if D equals 0?",
      hi: "अगर D का मान 0 हो तो क्या होगा?",
      hinglish: "Agar D = 0 aa jaye toh kya hota hai?",
    },
    followUpAnswer: {
      en: "When D = 0, the quadratic equation has two equal real roots, both equal to -b / (2a).",
      hi: "जब D = 0 होता है, तो समीकरण के दो बराबर वास्तविक मूल होते हैं, और प्रत्येक का मान -b / (2a) होता है।",
      hinglish: "Jab D = 0 hota hai, toh equation ke do equal real roots hote hain: -b / (2a).",
    },
    practiceQuestion: {
      en: "For x² + 4x + 4 = 0, what is the value of discriminant D = b² - 4ac?",
      hi: "x² + 4x + 4 = 0 के लिए विविक्तकर D = b² - 4ac का मान क्या होगा?",
      hinglish: "x² + 4x + 4 = 0 ke liye discriminant D = b² - 4ac ki value kya hogi?",
    },
    options: [
      { id: "a", text: "16" },
      { id: "b", text: "0" },
      { id: "c", text: "-16" },
      { id: "d", text: "8" },
    ],
    correctOptionId: "b",
    feedbackCorrect: {
      en: "Exactly right! 4² - 4(1)(4) = 16 - 16 = 0, so the equation has equal real roots.",
      hi: "बिल्कुल सही! 4² - 4(1)(4) = 16 - 16 = 0, इसलिए इसके दोनों मूल बराबर हैं।",
      hinglish: "Bilkul sahi! 4² - 4(1)(4) = 16 - 16 = 0, yani iske do equal real roots hain.",
    },
    feedbackRetry: {
      en: "Let's walk through it together: a = 1, b = 4, c = 4. So b² - 4ac = 4² - 4(1)(4) = 16 - 16 = 0.",
      hi: "आइए साथ हल करें: a = 1, b = 4, c = 4। अतः b² - 4ac = 16 - 16 = 0 होगा।",
      hinglish:
        "Saath mein check karte hain: a = 1, b = 4, c = 4. Toh b² - 4ac = 16 - 16 = 0 aayega.",
    },
  },
];

export function InteractivePreviewSection() {
  const { language } = useLanguage();
  const [activeId, setActiveId] = useState<"science" | "math">("science");
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const scenario = scenarios.find((s) => s.id === activeId) ?? scenarios[0];
  const isCorrect = selectedOption === scenario.correctOptionId;

  const handleSwitchTopic = (id: "science" | "math") => {
    setActiveId(id);
    setShowFollowUp(false);
    setSelectedOption(null);
  };

  return (
    <section
      id="preview"
      className="scroll-mt-20 border-b border-[var(--border-default)] bg-[var(--bg-main)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Interactive Product Preview
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-hindi-safe">
              {language === "hi"
                ? "देखें AI शिक्षक कैसे सिखाता है।"
                : language === "hinglish"
                  ? "Dekhein AI Teacher kaise step-by-step sikhata hai."
                  : "See how a guided teaching session works."}
            </h2>
          </div>

          {/* Topic Switcher */}
          <div
            role="tablist"
            aria-label="Choose interactive preview topic"
            className="inline-flex flex-wrap gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5"
          >
            {scenarios.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleSwitchTopic(item.id)}
                  className={cn(
                    "min-h-[40px] rounded-[var(--radius-sm)] px-3.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer font-hindi-safe",
                    active
                      ? "bg-[var(--color-primary)] text-white"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {item.label[language]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Split Frame */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Guided AI Conversation */}
          <div className="lg:col-span-7 rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] pb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {scenario.chapter}
                </span>
              </div>
              <Badge variant="default">Sample Walkthrough</Badge>
            </div>

            <div className="mt-5 space-y-4">
              {/* Student */}
              <div className="ml-auto max-w-[90%] rounded-[var(--radius-lg)] rounded-tr-sm bg-[var(--color-primary)] px-4 py-3 text-sm text-white font-hindi-safe">
                {scenario.studentQuestion[language]}
              </div>

              {/* AI */}
              <div className="mr-auto max-w-[95%] rounded-[var(--radius-lg)] rounded-tl-sm border border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-3.5 text-sm leading-relaxed text-[var(--text-primary)] font-hindi-safe">
                {scenario.aiExplanation[language]}
              </div>

              {/* Interactive Follow-up */}
              {!showFollowUp ? (
                <div className="pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFollowUp(true)}
                    className="font-hindi-safe"
                  >
                    <Sparkles className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Ask follow-up: &ldquo;{scenario.followUpPrompt[language]}&rdquo;</span>
                  </Button>
                </div>
              ) : (
                <>
                  <div className="ml-auto max-w-[85%] rounded-[var(--radius-lg)] rounded-tr-sm bg-[var(--color-primary)] px-4 py-2.5 text-sm text-white font-hindi-safe">
                    {scenario.followUpPrompt[language]}
                  </div>
                  <div className="mr-auto max-w-[95%] rounded-[var(--radius-lg)] rounded-tl-sm border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] px-4 py-3.5 text-sm leading-relaxed text-[var(--text-primary)] font-hindi-safe">
                    {scenario.followUpAnswer[language]}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right: Practice Check */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  Practice Question
                </span>
                {selectedOption && (
                  <button
                    type="button"
                    onClick={() => setSelectedOption(null)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>

              <p className="mt-4 text-base font-semibold leading-relaxed text-[var(--text-primary)] font-hindi-safe">
                {scenario.practiceQuestion[language]}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {scenario.options.map((opt) => {
                  const chosen = selectedOption === opt.id;
                  const showRight =
                    selectedOption !== null && opt.id === scenario.correctOptionId;
                  const showWrong = chosen && !isCorrect;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedOption(opt.id)}
                      className={cn(
                        "flex min-h-[44px] w-full items-center justify-between rounded-[var(--radius-md)] border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer",
                        showRight
                          ? "border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--text-primary)]"
                          : showWrong
                            ? "border-[var(--color-warning)] bg-[var(--color-warning-soft)] text-[var(--text-primary)]"
                            : chosen
                              ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                              : "border-[var(--border-default)] bg-[var(--bg-main)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                      )}
                    >
                      <span className="font-mono">{opt.text}</span>
                      {showRight && (
                        <CheckCircle2
                          className="h-4 w-4 text-[var(--color-success)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedOption && (
              <div
                role="status"
                className={cn(
                  "mt-5 rounded-[var(--radius-md)] border p-4 text-sm leading-relaxed font-hindi-safe",
                  isCorrect
                    ? "border-[var(--color-success)]/30 bg-[var(--color-success-soft)] text-[var(--text-primary)]"
                    : "border-[var(--color-warning)]/35 bg-[var(--color-warning-soft)] text-[var(--text-primary)]"
                )}
              >
                {isCorrect
                  ? scenario.feedbackCorrect[language]
                  : scenario.feedbackRetry[language]}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
