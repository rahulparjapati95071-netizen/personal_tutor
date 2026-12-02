import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  Home,
  LineChart,
  MessageSquareText,
  Settings,
  Bookmark,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Student Workspace Shell",
  description: "Student dashboard application shell (Phase 1 foundation).",
  robots: { index: false, follow: false },
};

const sidebarItems = [
  { label: "Dashboard", icon: Home, active: true },
  { label: "AI Teacher", icon: MessageSquareText, active: false },
  { label: "My Subjects", icon: BookOpen, active: false },
  { label: "Practice", icon: ClipboardCheck, active: false },
  { label: "Tests", icon: GraduationCap, active: false },
  { label: "Study Planner", icon: CalendarClock, active: false },
  { label: "Progress", icon: LineChart, active: false },
  { label: "Saved Questions", icon: Bookmark, active: false },
  { label: "Settings", icon: Settings, active: false },
];

export default function DashboardShellPage() {
  return (
    <div className="flex min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Desktop Sidebar Shell */}
      <aside
        aria-label="Student workspace navigation"
        className="hidden md:flex md:w-64 md:flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
      >
        <Link href="/" className="mb-6 inline-flex px-2">
          <BrandLogo />
        </Link>

        <nav className="flex-1 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={
                  item.active
                    ? "flex min-h-[42px] items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-primary-soft)] px-3 text-sm font-semibold text-[var(--color-primary)]"
                    : "flex min-h-[42px] items-center justify-between gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium text-[var(--text-muted)]"
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {!item.active && (
                  <span className="text-[10px] font-medium uppercase tracking-wider">
                    Phase 2+
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-default)] pt-4">
          <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" }) + " w-full"}>
            Back to Public Site
          </Link>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex flex-1 flex-col pb-20 md:pb-0">
        <header className="flex h-16 items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="md:hidden">
              <BrandLogo showWordmark={false} />
            </Link>
            <h1 className="text-lg font-semibold">Student Workspace</h1>
            <Badge variant="primary">Phase 1 Shell</Badge>
          </div>
          <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Home
          </Link>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
          <Card>
            <CardHeader>
              <CardTitle>Welcome to your Student Workspace Shell</CardTitle>
              <CardDescription>
                In Phase 2, this workspace will connect to your personal onboarding profile, CBSE Class 9 &amp; 10 chapters, and real learning progress—with zero fabricated statistics.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4 text-sm text-[var(--text-secondary)]">
                No active learning sessions yet. Start Phase 2 to enable onboarding, subject selection, and chapter workspaces.
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/#preview" className={buttonVariants({ variant: "primary", size: "md" })}>
                  Try Interactive Landing Preview
                </Link>
                <Link href="/" className={buttonVariants({ variant: "outline", size: "md" })}>
                  Return to Landing Page
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile workspace navigation"
          className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-2 md:hidden"
        >
          {[
            { label: "Home", icon: Home, highlight: false },
            { label: "Learn", icon: BookOpen, highlight: false },
            { label: "AI Teacher", icon: MessageSquareText, highlight: true },
            { label: "Practice", icon: ClipboardCheck, highlight: false },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <span
                key={tab.label}
                className={
                  tab.highlight
                    ? "flex flex-col items-center gap-0.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3 py-1.5 text-[11px] font-semibold text-white"
                    : "flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]"
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </span>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
