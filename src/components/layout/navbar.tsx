"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Moon, Sun, X, Languages } from "lucide-react";
import { brandConfig, type LanguageCode } from "@/config/brand";
import { publicNavItems } from "@/config/navigation";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { BrandLogo } from "@/components/ui/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const authLabels = {
  login: { en: "Login", hi: "लॉगिन", hinglish: "Login" },
  getStarted: { en: "Get Started", hi: "शुरू करें", hinglish: "Get Started" },
  languageLabel: {
    en: "Select learning language",
    hi: "पढ़ाई की भाषा चुनें",
    hinglish: "Padhai ki bhasha chunein",
  },
  themeToggle: {
    en: "Toggle color theme",
    hi: "थीम बदलें",
    hinglish: "Theme badlein",
  },
};

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resolvedTheme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-200 border-b",
        scrolled
          ? "border-[var(--border-default)] bg-[var(--bg-surface)]/92 backdrop-blur-md shadow-[var(--shadow-xs)]"
          : "border-transparent bg-[var(--bg-main)]/80 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="rounded-[var(--radius-md)] focus-visible:outline-none focus-visible:shadow-[var(--ring-focus)]"
          aria-label={`${brandConfig.name} Home`}
        >
          <BrandLogo />
        </Link>

        {/* Desktop Links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {publicNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[40px] items-center rounded-[var(--radius-md)] px-3.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors font-hindi-safe"
            >
              {item.label[language]}
            </Link>
          ))}
        </nav>

        {/* Desktop Controls */}
        <div className="hidden lg:flex items-center gap-2.5">
          {/* Language Selector */}
          <div
            role="group"
            aria-label={authLabels.languageLabel[language]}
            className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
          >
            <Languages
              aria-hidden="true"
              className="ml-1.5 mr-1 h-4 w-4 text-[var(--text-muted)]"
            />
            {brandConfig.supportedLanguages.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code as LanguageCode)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[32px] rounded-[var(--radius-sm)] px-2.5 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-[var(--color-primary)] text-[var(--text-inverse)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {lang.nativeLabel}
                </button>
              );
            })}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={authLabels.themeToggle[language]}
            title={authLabels.themeToggle[language]}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "min-h-[40px]")}
          >
            {authLabels.login[language]}
          </Link>
          <Link
            href="/signup"
            className={cn(buttonVariants({ variant: "primary", size: "sm" }), "min-h-[40px] px-4")}
          >
            {authLabels.getStarted[language]}
          </Link>
        </div>

        {/* Mobile Compact Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={authLabels.themeToggle[language]}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-4 pb-6 pt-4 shadow-[var(--shadow-md)]"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {publicNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] font-hindi-safe"
              >
                {item.label[language]}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-[var(--border-default)] pt-4">
            <p className="mb-2 text-xs font-medium text-[var(--text-muted)]">
              {authLabels.languageLabel[language]}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {brandConfig.supportedLanguages.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code as LanguageCode)}
                    aria-pressed={active}
                    className={cn(
                      "min-h-[44px] rounded-[var(--radius-md)] border text-sm font-medium transition-colors",
                      active
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--text-inverse)]"
                        : "border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                    )}
                  >
                    {lang.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              {authLabels.login[language]}
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileOpen(false)}
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              {authLabels.getStarted[language]}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
