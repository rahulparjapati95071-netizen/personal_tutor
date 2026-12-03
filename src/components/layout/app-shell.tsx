"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  BookX,
  CalendarClock,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  FileSearch,
  GraduationCap,
  Home,
  LineChart,
  Loader2,
  LogOut,
  MessageSquareText,
  Moon,
  RotateCw,
  Search,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { brandConfig, type LanguageCode } from "@/config/brand";
import { curriculumCatalog } from "@/content/curriculum";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  children: React.ReactNode;
}

function AppShellInner({ title, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOutUser } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (profile && !profile.onboardingCompleted) {
      router.replace("/onboarding");
    }
  }, [loading, user, profile, router]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: {
      chapterId: string;
      subjectId: string;
      classLevel: string;
      chapterTitle: string;
      subjectTitle: string;
    }[] = [];
    for (const subject of curriculumCatalog) {
      for (const ch of subject.chapters) {
        const chTitle = ch.title[language];
        const subTitle = subject.title[language];
        if (
          chTitle.toLowerCase().includes(q) ||
          ch.title.en.toLowerCase().includes(q) ||
          subTitle.toLowerCase().includes(q)
        ) {
          results.push({
            chapterId: ch.id,
            subjectId: subject.id,
            classLevel: subject.classLevel,
            chapterTitle: chTitle,
            subjectTitle: subTitle,
          });
        }
      }
    }
    return results.slice(0, 6);
  }, [searchQuery, language]);

  if (loading || !user || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-main)]">
        <div className="flex flex-col items-center gap-3 text-sm text-[var(--text-secondary)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-primary)]" />
          <span>Loading your workspace...</span>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/ncert-intelligence", label: "NCERT Intelligence", icon: BookOpen },
    { href: "/exam-intelligence", label: "CBSE Exam Intelligence", icon: FileSearch },
    { href: "/answer-evaluator", label: "AI Board Examiner", icon: FileCheck2 },
    { href: "/mistake-book", label: "Mistake Book", icon: BookX },
    { href: "/revision", label: "Smart Revision", icon: RotateCw },
    { href: "/teacher", label: "AI Teacher", icon: MessageSquareText },
    { href: "/subjects", label: "My Subjects", icon: BookOpen },
    { href: "/practice", label: "Practice", icon: ClipboardCheck },
    { href: "/tests", label: "Tests", icon: GraduationCap },
    { href: "/planner", label: "Study Planner", icon: CalendarClock },
    { href: "/progress", label: "Progress", icon: LineChart },
    { href: "/saved", label: "Saved Questions", icon: Bookmark },
    { href: "/billing", label: "Billing & Plans", icon: CreditCard },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Student navigation"
        className="hidden lg:flex lg:w-64 lg:flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
      >
        <Link href="/dashboard" className="mb-6 inline-flex px-2">
          <BrandLogo />
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-[42px] items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-default)] pt-4 space-y-2">
          <div className="flex items-center gap-2.5 px-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
              {(profile.name || "S").charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {profile.name || "Student"}
              </p>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {profile.preferences.classLevel} • {profile.preferences.board}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOutUser();
              router.push("/");
            }}
            className="flex min-h-[40px] w-full items-center gap-2 rounded-[var(--radius-md)] px-3 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col pb-20 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="lg:hidden">
              <BrandLogo showWordmark={false} />
            </Link>
            <h1 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] truncate">
              {title}
            </h1>
          </div>

          {/* Search */}
          <div className="relative hidden md:block w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapters..."
              aria-label="Search chapters"
              className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-40 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--shadow-md)]">
                {searchResults.map((res) => (
                  <Link
                    key={res.chapterId}
                    href={`/subjects/${res.subjectId}/${res.chapterId}`}
                    onClick={() => setSearchQuery("")}
                    className="block rounded-[var(--radius-sm)] px-3 py-2 text-xs hover:bg-[var(--bg-subtle)]"
                  >
                    <p className="font-semibold text-[var(--text-primary)] font-hindi-safe">
                      {res.chapterTitle}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {res.classLevel} • {res.subjectTitle}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex items-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-0.5">
              {brandConfig.supportedLanguages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code as LanguageCode)}
                  className={cn(
                    "min-h-[30px] rounded-[var(--radius-sm)] px-2 text-xs font-medium cursor-pointer",
                    language === lang.code
                      ? "bg-[var(--color-primary)] text-white"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  {lang.nativeLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/settings"
              aria-label="Student profile and settings"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile workspace navigation"
          className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-2 lg:hidden"
        >
          <Link
            href="/dashboard"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium",
              pathname === "/dashboard"
                ? "text-[var(--color-primary)] font-semibold"
                : "text-[var(--text-muted)]"
            )}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>

          <Link
            href="/subjects"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium",
              pathname.startsWith("/subjects")
                ? "text-[var(--color-primary)] font-semibold"
                : "text-[var(--text-muted)]"
            )}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Learn</span>
          </Link>

          <Link
            href="/teacher"
            className="flex flex-col items-center gap-0.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3.5 py-1.5 text-[11px] font-semibold text-white"
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span>AI Teacher</span>
          </Link>

          <Link
            href="/practice"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium",
              pathname.startsWith("/practice")
                ? "text-[var(--color-primary)] font-semibold"
                : "text-[var(--text-muted)]"
            )}
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>Practice</span>
          </Link>

          <Link
            href="/ncert-intelligence"
            className={cn(
              "flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium",
              pathname.startsWith("/ncert-intelligence")
                ? "text-[var(--color-primary)] font-semibold"
                : "text-[var(--text-muted)]"
            )}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>NCERT</span>
          </Link>

          <Link
            href="/exam-intelligence"
            className={cn(
              "flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium",
              pathname.startsWith("/exam-intelligence")
                ? "text-[var(--color-primary)] font-semibold"
                : "text-[var(--text-muted)]"
            )}
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>PYQs</span>
          </Link>

          <Link
            href="/settings"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium",
              pathname === "/settings"
                ? "text-[var(--color-primary)] font-semibold"
                : "text-[var(--text-muted)]"
            )}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Profile</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

export function AppShell(props: AppShellProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-main)]" />}>
      <AppShellInner {...props} />
    </Suspense>
  );
}
