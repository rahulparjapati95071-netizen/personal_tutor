import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Info, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Get Started",
  description: "Create your student account and personalize your CBSE learning workspace.",
};

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-14">
        <Card className="w-full max-w-md shadow-[var(--shadow-md)]">
          <CardHeader>
            <CardTitle className="text-2xl">Start Learning Free</CardTitle>
            <CardDescription>
              Set up your student profile for CBSE Class 9 or Class 10.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-primary)]/25 bg-[var(--color-primary-soft)] p-3.5 text-xs leading-relaxed text-[var(--text-primary)]"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <span>
                <strong>Integration Setup (Phase 2):</strong> Account creation and the 8-step onboarding wizard will connect to Supabase Auth &amp; PostgreSQL in Phase 2.
              </span>
            </div>

            <form className="space-y-4">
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
                  placeholder="Your full name"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Email address (or Parent&apos;s email)
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="parent@vidyaai.example"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-secondary)]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden="true" />
                <span>
                  Students under 18 will complete a verifiable parental consent step during onboarding in Phase 2.
                </span>
              </div>

              <Button type="button" disabled className="w-full">
                Create Free Account (Available in Phase 2)
              </Button>
            </form>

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
