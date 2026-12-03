"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { z } from "zod";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { completeStudentOnboarding } from "@/lib/database/student-service";
import type { LanguageCode } from "@/config/brand";
import type {
  BoardOption,
  ClassOption,
  LearningGoal,
  LearningLevel,
  StudentProfile,
  SubjectId,
} from "@/types/student";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 8;

const subjectChoices: { id: SubjectId; label: string; hint: string }[] = [
  { id: "math", label: "Mathematics", hint: "Priority CBSE focus" },
  { id: "science", label: "Science", hint: "Priority CBSE focus" },
  { id: "social-science", label: "Social Science", hint: "History, Civics, Geo, Eco" },
  { id: "english", label: "English", hint: "Grammar & Writing" },
  { id: "hindi", label: "Hindi", hint: "व्याकरण एवं लेखन" },
];

const goalChoices: { id: LearningGoal; label: string }[] = [
  { id: "understand_concepts", label: "Understand concepts clearly" },
  { id: "prepare_exams", label: "Prepare for school & board exams" },
  { id: "improve_weak_subjects", label: "Improve weak subjects" },
  { id: "practice_questions", label: "Practice questions regularly" },
  { id: "revise_chapters", label: "Revise chapters systematically" },
];

const levelChoices: { id: LearningLevel; title: string; desc: string }[] = [
  { id: "beginner", title: "Beginner", desc: "Start from basics with extra simple examples." },
  { id: "intermediate", title: "Intermediate", desc: "Balanced explanations and practice sets." },
  { id: "advanced", title: "Advanced", desc: "Faster overview with challenging application questions." },
  { id: "assess_me", title: "Let AI assess my level", desc: "Adapt gently based on your first sessions." },
];

function OnboardingWizardForm({
  uid,
  initialProfile,
}: {
  uid: string;
  initialProfile: StudentProfile | null;
}) {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const { setLanguage: setGlobalLanguage } = useLanguage();

  const [step, setStep] = useState(1);
  const [name, setName] = useState(initialProfile?.name ?? "");
  const [isUnder18, setIsUnder18] = useState(
    initialProfile?.parentalConsent?.isUnder18 ?? true
  );
  const [guardianEmail, setGuardianEmail] = useState(
    initialProfile?.parentalConsent?.guardianEmail ?? ""
  );
  const [consentGiven, setConsentGiven] = useState(
    initialProfile?.parentalConsent?.consentGiven ?? false
  );

  const [board, setBoard] = useState<BoardOption>(
    initialProfile?.preferences?.board ?? "CBSE"
  );
  const [classLevel, setClassLevel] = useState<ClassOption>(
    initialProfile?.preferences?.classLevel ?? "Class 10"
  );
  const [examTargetDate, setExamTargetDate] = useState<string>(
    initialProfile?.preferences?.examTargetDate ?? ""
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(
    initialProfile?.preferences?.dailyGoalMinutes ?? 45
  );
  const [language, setLanguage] = useState<LanguageCode>(
    initialProfile?.preferences?.language ?? "en"
  );
  const [subjects, setSubjects] = useState<SubjectId[]>(
    initialProfile?.preferences?.subjects ?? ["math", "science"]
  );
  const [goals, setGoals] = useState<LearningGoal[]>(
    initialProfile?.preferences?.goals ?? ["understand_concepts"]
  );
  const [learningLevel, setLearningLevel] = useState<LearningLevel>(
    initialProfile?.preferences?.learningLevel ?? "assess_me"
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function toggleSubject(id: SubjectId) {
    setSubjects((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  }

  function toggleGoal(id: LearningGoal) {
    setGoals((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  }

  function handleNext() {
    setErrorMsg(null);
    if (step === 1) {
      if (name.trim().length < 2) {
        setErrorMsg("Please enter your name so your AI teacher knows how to address you.");
        return;
      }
      if (isUnder18) {
        const emailCheck = z.string().trim().email().safeParse(guardianEmail);
        if (!emailCheck.success) {
          setErrorMsg("Please provide a valid parent or guardian email address.");
          return;
        }
        if (!consentGiven) {
          setErrorMsg("Please confirm parental or guardian consent to continue.");
          return;
        }
      }
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  }

  async function handleFinish() {
    setErrorMsg(null);
    setSaving(true);
    try {
      await completeStudentOnboarding({
        uid,
        name: name.trim(),
        parentalConsent: {
          isUnder18,
          guardianEmail: isUnder18 ? guardianEmail.trim() : undefined,
          consentGiven: !isUnder18 || consentGiven,
          consentedAt: new Date().toISOString(),
        },
        preferences: {
          board,
          classLevel,
          academicSession: "2026-27",
          examTargetDate: examTargetDate.trim() || undefined,
          language,
          subjects,
          goals,
          learningLevel,
          dailyGoalMinutes,
          remindersEnabled: initialProfile?.preferences?.remindersEnabled ?? true,
        },
      });
      setGlobalLanguage(language);
      await refreshProfile();
      router.push("/dashboard");
    } catch {
      setErrorMsg("Could not save your preferences right now. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <BrandLogo />
          </Link>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Step {step} of {TOTAL_STEPS}
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Onboarding progress"
          className="mb-6 h-2 w-full overflow-hidden rounded-full bg-[var(--border-default)]"
        >
          <div
            className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <Card className="shadow-[var(--shadow-md)]">
          <CardContent className="p-6 sm:p-8">
            {errorMsg && (
              <div
                role="alert"
                className="mb-5 rounded-[var(--radius-md)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-3.5 text-sm text-[var(--text-primary)]"
              >
                {errorMsg}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                    Let&apos;s personalize your learning experience.
                  </h1>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    This takes less than a minute and you can change any preference later in Settings.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="onboard-name"
                    className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                  >
                    What should your AI teacher call you?
                  </label>
                  <input
                    id="onboard-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name"
                    className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm"
                  />
                </div>

                <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" />
                    <span>Parental Consent &amp; Age Confirmation</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsUnder18(true)}
                      className={cn(
                        "min-h-[38px] flex-1 rounded-[var(--radius-sm)] border text-xs font-medium cursor-pointer",
                        isUnder18
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                          : "border-[var(--border-default)] bg-[var(--bg-surface)]"
                      )}
                    >
                      Under 18
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsUnder18(false)}
                      className={cn(
                        "min-h-[38px] flex-1 rounded-[var(--radius-sm)] border text-xs font-medium cursor-pointer",
                        !isUnder18
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                          : "border-[var(--border-default)] bg-[var(--bg-surface)]"
                      )}
                    >
                      18 or older
                    </button>
                  </div>
                  {isUnder18 && (
                    <div className="space-y-2.5">
                      <input
                        type="email"
                        value={guardianEmail}
                        onChange={(e) => setGuardianEmail(e.target.value)}
                        placeholder="Parent / guardian email"
                        aria-label="Parent or guardian email"
                        className="min-h-[40px] w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs"
                      />
                      <label className="flex items-start gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consentGiven}
                          onChange={(e) => setConsentGiven(e.target.checked)}
                          className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                        />
                        <span>
                          Parent/guardian permission is confirmed for educational use of VIDYAAI.
                        </span>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">Select your education board</h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  CBSE is our primary focus right now, with more boards expanding soon.
                </p>
                <div className="space-y-2.5">
                  {(["CBSE", "State Board", "Other"] as BoardOption[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setBoard(item)}
                      className={cn(
                        "flex min-h-[52px] w-full items-center justify-between rounded-[var(--radius-md)] border px-4 text-left font-medium cursor-pointer",
                        board === item
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                          : "border-[var(--border-default)] bg-[var(--bg-main)]"
                      )}
                    >
                      <span>{item}</span>
                      {item === "CBSE" && (
                        <span className="text-xs font-semibold">Recommended</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">Which class are you studying in?</h1>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(["Class 9", "Class 10", "Class 12"] as ClassOption[]).map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setClassLevel(cls)}
                      className={cn(
                        "flex min-h-[84px] flex-col items-start justify-center rounded-[var(--radius-lg)] border p-4 text-left cursor-pointer",
                        classLevel === cls
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                          : "border-[var(--border-default)] bg-[var(--bg-main)]"
                      )}
                    >
                      <span className="text-lg font-bold">{cls}</span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {cls === "Class 12"
                          ? "Senior Secondary Boards"
                          : cls === "Class 10"
                            ? "Secondary Board Exam"
                            : "Core foundation"}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="onboard-daily-mins"
                      className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Daily study availability (minutes)
                    </label>
                    <input
                      id="onboard-daily-mins"
                      type="number"
                      min={15}
                      max={240}
                      value={dailyGoalMinutes}
                      onChange={(e) =>
                        setDailyGoalMinutes(Math.max(15, Math.min(240, Number(e.target.value) || 45)))
                      }
                      className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="onboard-exam-date"
                      className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Target exam date (optional)
                    </label>
                    <input
                      id="onboard-exam-date"
                      type="date"
                      value={examTargetDate}
                      onChange={(e) => setExamTargetDate(e.target.value)}
                      className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">Choose your learning language</h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  You can switch languages anytime from the top bar.
                </p>
                <div className="space-y-2.5">
                  {[
                    { code: "hi" as LanguageCode, title: "Hindi (हिन्दी)", desc: "सरल देवनागरी हिंदी में व्याख्या" },
                    { code: "en" as LanguageCode, title: "English", desc: "Clear, student-friendly English" },
                    { code: "hinglish" as LanguageCode, title: "Hinglish", desc: "Natural Hindi + English mix" },
                  ].map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setLanguage(item.code)}
                      className={cn(
                        "flex min-h-[60px] w-full flex-col items-start justify-center rounded-[var(--radius-md)] border px-4 py-3 text-left cursor-pointer font-hindi-safe",
                        language === item.code
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                          : "border-[var(--border-default)] bg-[var(--bg-main)]"
                      )}
                    >
                      <span className="font-semibold text-[var(--text-primary)]">{item.title}</span>
                      <span className="text-xs text-[var(--text-secondary)]">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">Select your learning subjects</h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Pick at least one subject to feature on your dashboard.
                </p>
                <div className="space-y-2.5">
                  {subjectChoices.map((sub) => {
                    const selected = subjects.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleSubject(sub.id)}
                        aria-pressed={selected}
                        className={cn(
                          "flex min-h-[54px] w-full items-center justify-between rounded-[var(--radius-md)] border px-4 text-left cursor-pointer",
                          selected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                            : "border-[var(--border-default)] bg-[var(--bg-main)]"
                        )}
                      >
                        <div>
                          <p className="text-sm font-semibold">{sub.label}</p>
                          <p className="text-xs text-[var(--text-muted)]">{sub.hint}</p>
                        </div>
                        {selected && <CheckCircle2 className="h-5 w-5 text-[var(--color-primary)]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">What are your main learning goals?</h1>
                <div className="space-y-2.5">
                  {goalChoices.map((g) => {
                    const selected = goals.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleGoal(g.id)}
                        aria-pressed={selected}
                        className={cn(
                          "flex min-h-[50px] w-full items-center justify-between rounded-[var(--radius-md)] border px-4 text-left text-sm font-medium cursor-pointer",
                          selected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                            : "border-[var(--border-default)] bg-[var(--bg-main)]"
                        )}
                      >
                        <span>{g.label}</span>
                        {selected && <CheckCircle2 className="h-4 w-4 text-[var(--color-primary)]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">How should explanations start?</h1>
                <div className="space-y-2.5">
                  {levelChoices.map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setLearningLevel(lvl.id)}
                      className={cn(
                        "flex min-h-[60px] w-full flex-col items-start justify-center rounded-[var(--radius-md)] border px-4 py-3 text-left cursor-pointer",
                        learningLevel === lvl.id
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                          : "border-[var(--border-default)] bg-[var(--bg-main)]"
                      )}
                    >
                      <span className="text-sm font-semibold">{lvl.title}</span>
                      <span className="text-xs text-[var(--text-secondary)]">{lvl.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 8 && (
              <div className="space-y-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">You&apos;re all set, {name.trim() || "Student"}!</h1>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Your workspace is tailored for <strong>{board} {classLevel}</strong> in{" "}
                    <strong>{language === "hi" ? "Hindi" : language === "hinglish" ? "Hinglish" : "English"}</strong> with{" "}
                    <strong>{subjects.length}</strong> selected subjects.
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4 text-left text-xs text-[var(--text-secondary)] space-y-1.5">
                  <p>
                    Daily goal set to <strong>{dailyGoalMinutes} minutes</strong> for the{" "}
                    <strong>2026–27</strong> academic session.
                  </p>
                  <p>
                    Free plan includes 15 daily AI teacher messages, CBSE Exam Intelligence PYQs,
                    practice quizzes, and study planning—editable anytime in Settings.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--border-default)] pt-5">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  disabled={saving}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </Button>
              ) : (
                <span />
              )}

              {step < TOTAL_STEPS ? (
                <div className="flex items-center gap-2">
                  {(step === 6 || step === 7) && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                    >
                      Skip
                    </Button>
                  )}
                  <Button type="button" onClick={handleNext}>
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              ) : (
                <Button type="button" onClick={handleFinish} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Go to My Dashboard</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-main)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--color-primary)]" />
      </div>
    );
  }

  return (
    <OnboardingWizardForm
      key={profile?.updatedAt ?? user.uid}
      uid={user.uid}
      initialProfile={profile}
    />
  );
}
