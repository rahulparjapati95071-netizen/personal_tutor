"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { updateStudentSettings } from "@/lib/database/student-service";
import type { LanguageCode } from "@/config/brand";
import type {
  BoardOption,
  ClassOption,
  StudentProfile,
  SubjectId,
} from "@/types/student";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const subjectOptions: { id: SubjectId; label: string }[] = [
  { id: "math", label: "Mathematics" },
  { id: "science", label: "Science" },
  { id: "social-science", label: "Social Science" },
  { id: "english", label: "English" },
  { id: "hindi", label: "Hindi" },
];

function SettingsForm({ uid, profile }: { uid: string; profile: StudentProfile }) {
  const { refreshProfile } = useAuth();
  const { setLanguage: setGlobalLanguage } = useLanguage();

  const [name, setName] = useState(profile.name);
  const [board, setBoard] = useState<BoardOption>(profile.preferences.board);
  const [classLevel, setClassLevel] = useState<ClassOption>(profile.preferences.classLevel);
  const [language, setLanguage] = useState<LanguageCode>(profile.preferences.language);
  const [subjects, setSubjects] = useState<SubjectId[]>(profile.preferences.subjects);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(profile.preferences.dailyGoalMinutes);
  const [remindersEnabled, setRemindersEnabled] = useState(profile.preferences.remindersEnabled);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  function toggleSubject(id: SubjectId) {
    setSubjects((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      await updateStudentSettings({
        uid,
        name: name.trim() || profile.name,
        preferences: {
          ...profile.preferences,
          board,
          classLevel,
          language,
          subjects,
          dailyGoalMinutes: Math.max(15, Math.min(240, Number(dailyGoalMinutes) || 45)),
          remindersEnabled,
        },
      });
      setGlobalLanguage(language);
      await refreshProfile();
      setSavedNotice("Your learning preferences have been updated.");
    } catch {
      setSavedNotice("Could not save settings right now. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-3.5 text-sm text-[var(--text-primary)]"
        >
          <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div>
        <label htmlFor="set-name" className="mb-1.5 block text-sm font-medium">
          Student Name
        </label>
        <input
          id="set-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="set-board" className="mb-1.5 block text-sm font-medium">
            Board
          </label>
          <select
            id="set-board"
            value={board}
            onChange={(e) => setBoard(e.target.value as BoardOption)}
            className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
          >
            <option value="CBSE">CBSE</option>
            <option value="State Board">State Board</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="set-class" className="mb-1.5 block text-sm font-medium">
            Class
          </label>
          <select
            id="set-class"
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value as ClassOption)}
            className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
          >
            <option value="Class 9">Class 9</option>
            <option value="Class 10">Class 10</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="set-lang" className="mb-1.5 block text-sm font-medium">
            Preferred Language
          </label>
          <select
            id="set-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="hinglish">Hinglish</option>
          </select>
        </div>

        <div>
          <label htmlFor="set-goal" className="mb-1.5 block text-sm font-medium">
            Daily Study Goal (minutes)
          </label>
          <input
            id="set-goal"
            type="number"
            min={15}
            max={240}
            step={5}
            value={dailyGoalMinutes}
            onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
            className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-sm"
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">My Subjects</p>
        <div className="flex flex-wrap gap-2">
          {subjectOptions.map((sub) => {
            const active = subjects.includes(sub.id);
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => toggleSubject(sub.id)}
                aria-pressed={active}
                className={`min-h-[40px] rounded-[var(--radius-md)] border px-3.5 text-sm font-medium cursor-pointer ${
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                    : "border-[var(--border-default)] bg-[var(--bg-main)] text-[var(--text-secondary)]"
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)] cursor-pointer">
        <input
          type="checkbox"
          checked={remindersEnabled}
          onChange={(e) => setRemindersEnabled(e.target.checked)}
          className="h-4 w-4 accent-[var(--color-primary)]"
        />
        <span>Allow gentle daily study goal reminders (you can pause anytime)</span>
      </label>

      <Button type="submit" disabled={saving}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span>Save Preferences</span>
      </Button>
    </form>
  );
}

function SettingsContent() {
  const { user, profile } = useAuth();
  if (!profile || !user) return null;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile &amp; Learning Preferences</CardTitle>
          <CardDescription>
            Update your class, subjects, preferred language, and daily study goal anytime.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm key={profile.updatedAt} uid={user.uid} profile={profile} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AppShell title="Account Settings">
      <SettingsContent />
    </AppShell>
  );
}
