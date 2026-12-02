import React from "react";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { brandConfig } from "@/config/brand";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact Support",
  description: `Get in touch with the ${brandConfig.name} support team.`,
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-2xl flex-1 px-4 py-14 sm:px-6">
        <Card className="shadow-[var(--shadow-sm)]">
          <CardHeader>
            <CardTitle className="text-2xl">Contact Support</CardTitle>
            <CardDescription>
              Questions from students, parents, or educators? Reach out directly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4">
              <Mail className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Support Email
                </p>
                <a
                  href={`mailto:${brandConfig.supportEmail}`}
                  className="text-base font-semibold text-[var(--color-primary)] hover:underline"
                >
                  {brandConfig.supportEmail}
                </a>
              </div>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              In-app support ticket submission and admin support management will be wired to the database in Phase 6.
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
