import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Info } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your VIDYAAI student learning workspace.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-14">
        <Card className="w-full max-w-md shadow-[var(--shadow-md)]">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>
              Sign in to continue your CBSE Class 9 &amp; 10 learning sessions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-primary)]/25 bg-[var(--color-primary-soft)] p-3.5 text-xs leading-relaxed text-[var(--text-primary)]"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <span>
                <strong>Integration Setup (Phase 2):</strong> Supabase authentication is scheduled for Phase 2 once your Supabase project credentials are configured in{" "}
                <code className="font-mono">.env.local</code>.
              </span>
            </div>

            <form className="space-y-4">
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
                  placeholder="student@vidyaai.example"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <Button type="button" disabled className="w-full">
                Sign In (Available in Phase 2)
              </Button>
            </form>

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
