"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, MessageSquareText, Plus, Search, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import {
  deleteChatSession,
  deleteSavedItem,
  saveStudentItem,
} from "@/lib/database/student-service";
import type { SubjectId } from "@/types/student";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function SavedContent() {
  const { user, profile, refreshProfile } = useAuth();

  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteSubject, setNoteSubject] = useState<SubjectId>("science");
  const [savingNote, setSavingNote] = useState(false);

  const savedItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (profile?.savedItems ?? []).filter((item) => {
      const matchSub = subjectFilter === "all" || item.subjectId === subjectFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      return matchSub && matchQuery;
    });
  }, [profile?.savedItems, query, subjectFilter]);

  const chatSessions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (profile?.chatSessions ?? []).filter((s) => {
      const matchSub = subjectFilter === "all" || s.subjectId === subjectFilter;
      const matchQuery =
        !q ||
        s.chapterTitle.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q));
      return matchSub && matchQuery;
    });
  }, [profile?.chatSessions, query, subjectFilter]);

  if (!profile || !user) return null;

  async function handleCreateNote(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !noteTitle.trim() || !noteContent.trim()) return;
    setSavingNote(true);
    try {
      await saveStudentItem(user.uid, {
        id: `note-${Date.now()}`,
        kind: "note",
        subjectId: noteSubject,
        title: noteTitle.trim(),
        content: noteContent.trim(),
        createdAt: new Date().toISOString(),
      });
      setNoteTitle("");
      setNoteContent("");
      await refreshProfile();
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved notes, questions, or past AI sessions..."
            aria-label="Search saved items and history"
            className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter by subject"
          className="min-h-[44px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
        >
          <option value="all">All Subjects</option>
          <option value="math">Mathematics</option>
          <option value="science">Science</option>
          <option value="social-science">Social Science</option>
          <option value="english">English</option>
          <option value="hindi">Hindi</option>
        </select>
      </div>

      {/* Add Personal Note */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Plus className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <span>Add Personal Study Note</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateNote} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title (e.g., Ohm's Law formulas)"
                aria-label="Note title"
                className="min-h-[42px] sm:col-span-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              />
              <select
                value={noteSubject}
                onChange={(e) => setNoteSubject(e.target.value as SubjectId)}
                aria-label="Note subject"
                className="min-h-[42px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                <option value="math">Mathematics</option>
                <option value="science">Science</option>
                <option value="social-science">Social Science</option>
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write a formula, trick, or reminder for revision..."
              aria-label="Note content"
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] p-3 text-sm font-hindi-safe"
            />
            <Button type="submit" size="sm" disabled={savingNote || !noteTitle.trim() || !noteContent.trim()}>
              Save Note
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Saved Questions, Explanations & Notes */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Bookmark className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span>Saved Explanations, Questions &amp; Notes ({savedItems.length})</span>
        </h2>

        {savedItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedItems.map((item) => (
              <Card key={item.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="default" className="mb-1.5">
                        {item.kind} • {item.subjectId}
                      </Badge>
                      <CardTitle className="text-base font-hindi-safe">{item.title}</CardTitle>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={async () => {
                        await deleteSavedItem(user.uid, item.id);
                        await refreshProfile();
                      }}
                      className="text-[var(--text-muted)] hover:text-[var(--color-error)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm text-[var(--text-secondary)] font-hindi-safe">
                    {item.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-sm text-[var(--text-secondary)]">
              No saved questions or explanations yet. Click <strong>Save</strong> on any AI Teacher explanation or quiz question to keep it here for quick revision.
            </CardContent>
          </Card>
        )}
      </section>

      {/* Learning History */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <MessageSquareText className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <span>AI Teacher Session History ({chatSessions.length})</span>
        </h2>

        {chatSessions.length > 0 ? (
          <div className="space-y-3">
            {chatSessions.map((sess) => (
              <Card key={sess.id}>
                <CardHeader className="flex flex-row items-center justify-between gap-3 py-4">
                  <div>
                    <CardTitle className="text-base">{sess.chapterTitle}</CardTitle>
                    <CardDescription>
                      {sess.classLevel} • {sess.subjectId} • {sess.messages.length} messages •{" "}
                      {sess.updatedAt.slice(0, 10)}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/teacher?session=${encodeURIComponent(sess.id)}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Continue
                    </Link>
                    <button
                      type="button"
                      aria-label={`Delete session ${sess.chapterTitle}`}
                      onClick={async () => {
                        await deleteChatSession(user.uid, sess.id);
                        await refreshProfile();
                      }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--color-error)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-sm text-[var(--text-secondary)]">
              No AI Teacher conversations recorded yet. Start a session in{" "}
              <Link href="/teacher" className="font-semibold text-[var(--color-primary)] underline">
                AI Teacher
              </Link>{" "}
              and you can resume or delete it anytime here.
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}

export default function SavedPage() {
  return (
    <AppShell title="Saved & Learning History">
      <SavedContent />
    </AppShell>
  );
}
