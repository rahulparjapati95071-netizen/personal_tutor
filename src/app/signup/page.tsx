"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { z } from "zod";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/components/providers/auth-provider";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { getFriendlyAuthError } from "@/lib/firebase/auth-errors";
import { getOrCreateStudentProfile } from "@/lib/database/student-service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (at least 2 characters)."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export default function SignupPage() {
  const router = useRouter();
  const { user, profile, loading, firebaseReady } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isUnder18, setIsUnder18] = useState(true);
  const [guardianEmail, setGuardianEmail] = useState("");
  const [parentConsent, setParentConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(profile.onboardingCompleted ? "/dashboard" : "/onboarding");
    }
  }, [loading, user, profile, router]);

  function validateParentalConsent(): string | null {
    if (!isUnder18) return null;
    const checkGuardian = z.string().trim().email().safeParse(guardianEmail);
    if (!checkGuardian.success) {
      return "Please enter a valid parent or guardian email address for under-18 students.";
    }
    if (!parentConsent) {
      return "Please confirm parent or guardian consent before creating an account.";
    }
    return null;
  }

  async function handleEmailSignup(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = signupSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    const consentError = validateParentalConsent();
    if (consentError) {
      setErrorMsg(consentError);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg("Firebase Authentication is not configured yet.");
      return;
    }

    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password
      );
      await updateProfile(cred.user, { displayName: parsed.data.name });

      await getOrCreateStudentProfile({
        uid: cred.user.uid,
        name: parsed.data.name,
        email: parsed.data.email,
        parentalConsent: {
          isUnder18,
          guardianEmail: isUnder18 ? guardianEmail.trim() : undefined,
          consentGiven: !isUnder18 || parentConsent,
          consentedAt: new Date().toISOString(),
        },
      });

      router.push("/onboarding");
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    setErrorMsg(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg("Firebase Authentication is not configured yet.");
      return;
    }

    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const student = await getOrCreateStudentProfile({
        uid: cred.user.uid,
        name: cred.user.displayName || "",
        email: cred.user.email || "",
      });
      router.push(student.onboardingCompleted ? "/dashboard" : "/onboarding");
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-[var(--shadow-md)]">
          <CardHeader>
            <CardTitle className="text-2xl">Start Learning Free</CardTitle>
            <CardDescription>
              Create your student account for CBSE Class 9 or Class 10.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {!firebaseReady && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-warning)]/40 bg-[var(--color-warning-soft)] p-3.5 text-xs text-[var(--text-primary)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]" />
                <span>
                  Firebase keys are missing in <code>.env.local</code>. Add them and restart the dev server.
                </span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-3.5 text-sm text-[var(--text-primary)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleEmailSignup} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="signup-name"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Student Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav / Ananya"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@vidyaai.example"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Create Password (min 6 characters)
                </label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              {/* Age & Parental Consent Safeguard */}
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
                  <span>Age &amp; Student Privacy Check</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsUnder18(true)}
                    aria-pressed={isUnder18}
                    className={`min-h-[38px] flex-1 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer ${
                      isUnder18
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    Student under 18
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsUnder18(false)}
                    aria-pressed={!isUnder18}
                    className={`min-h-[38px] flex-1 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer ${
                      !isUnder18
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    18 or older
                  </button>
                </div>

                {isUnder18 && (
                  <div className="space-y-2.5 pt-1">
                    <div>
                      <label
                        htmlFor="guardian-email"
                        className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        Parent / Guardian Email
                      </label>
                      <input
                        id="guardian-email"
                        type="email"
                        value={guardianEmail}
                        onChange={(e) => setGuardianEmail(e.target.value)}
                        placeholder="parent@vidyaai.example"
                        className="min-h-[40px] w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                    <label className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={parentConsent}
                        onChange={(e) => setParentConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[var(--color-primary)]"
                      />
                      <span>
                        My parent or legal guardian has reviewed the{" "}
                        <Link href="/privacy" className="text-[var(--color-primary)] underline">
                          Privacy Policy
                        </Link>{" "}
                        and consents to my learning account.
                      </span>
                    </label>
                  </div>
                )}
              </div>

              <Button type="submit" disabled={submitting || !firebaseReady} className="w-full">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Create Free Account</span>
              </Button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[var(--border-default)]" />
              <span className="mx-3 shrink text-xs uppercase text-[var(--text-muted)]">or</span>
              <div className="flex-grow border-t border-[var(--border-default)]" />
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={submitting || !firebaseReady}
              onClick={handleGoogleSignup}
              className="w-full"
            >
              Continue with Google
            </Button>

            <p className="text-center text-sm text-[var(--text-secondary)]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
