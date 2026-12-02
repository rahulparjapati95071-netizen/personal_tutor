"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/components/providers/auth-provider";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { getFriendlyAuthError } from "@/lib/firebase/auth-errors";
import { getOrCreateStudentProfile } from "@/lib/database/student-service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export default function LoginPage() {
  const router = useRouter();
  const { user, profile, loading, firebaseReady } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(profile.onboardingCompleted ? "/dashboard" : "/onboarding");
    }
  }, [loading, user, profile, router]);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Please check your inputs.");
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg("Firebase Authentication is not configured yet.");
      return;
    }

    setSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password
      );
      const student = await getOrCreateStudentProfile({
        uid: cred.user.uid,
        name: cred.user.displayName || "",
        email: cred.user.email || parsed.data.email,
      });
      router.push(student.onboardingCompleted ? "/dashboard" : "/onboarding");
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setErrorMsg(null);
    setInfoMsg(null);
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

  async function handleForgotPassword() {
    setErrorMsg(null);
    setInfoMsg(null);
    const emailCheck = z.string().trim().email().safeParse(email);
    if (!emailCheck.success) {
      setErrorMsg("Enter your email address above first so we can send a reset link.");
      return;
    }
    const auth = getFirebaseAuth();
    if (!auth) return;

    try {
      await sendPasswordResetEmail(auth, emailCheck.data);
      setInfoMsg("Password reset link sent! Please check your email inbox.");
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-[var(--shadow-md)]">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>
              Sign in to continue your CBSE Class 9 &amp; 10 learning sessions.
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
                  Firebase keys are missing in <code>.env.local</code>. Add them and restart the dev server to enable login.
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

            {infoMsg && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-3.5 text-sm text-[var(--text-primary)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleEmailLogin} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Email address
                </label>
                <input
                  id="login-email"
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
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-[var(--text-primary)]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <Button type="submit" disabled={submitting || !firebaseReady} className="w-full">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Sign In</span>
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
              onClick={handleGoogleLogin}
              className="w-full"
            >
              Continue with Google
            </Button>

            <p className="text-center text-sm text-[var(--text-secondary)]">
              New to VIDYAAI?{" "}
              <Link
                href="/signup"
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                Create a free account
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
