"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  Flag,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  PanelLeft,
  PanelRight,
  RefreshCw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { getChapterById, getSubjectsForClass } from "@/content/curriculum";
import { teachingModeMetadata, type TeachingMode } from "@/lib/ai/teaching-engine";
import { getDailyMessageLimit, type PlanTier } from "@/lib/ai/usage-manager";
import {
  saveStudentItem,
  saveTeacherSessionTurn,
  submitSupportOrFlagTicket,
} from "@/lib/database/student-service";
import {
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from "@/lib/voice/speech";
import type { ClassOption, StoredChatMessage, SubjectId } from "@/types/student";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

let clientTurnSeq = 0;
function nextTurnId(prefix: string): string {
  clientTurnSeq += 1;
  return `${prefix}-${clientTurnSeq}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AiTeacherWorkspace() {
  const searchParams = useSearchParams();
  const { user, profile, refreshProfile } = useAuth();
  const { language } = useLanguage();

  const initialChapterParam = searchParams.get("chapter");
  const initialSessionParam = searchParams.get("session");

  const existingSession = useMemo(
    () =>
      initialSessionParam
        ? profile?.chatSessions?.find((s) => s.id === initialSessionParam)
        : undefined,
    [initialSessionParam, profile?.chatSessions]
  );

  const initialChapterMatch = initialChapterParam
    ? getChapterById(initialChapterParam)
    : null;

  const [classLevel, setClassLevel] = useState<ClassOption>(
    existingSession?.classLevel ??
      initialChapterMatch?.subject.classLevel ??
      profile?.preferences.classLevel ??
      "Class 10"
  );
  const subjectsForClass = useMemo(() => getSubjectsForClass(classLevel), [classLevel]);

  const [subjectId, setSubjectId] = useState<SubjectId>(
    existingSession?.subjectId ??
      initialChapterMatch?.subject.id ??
      profile?.preferences.subjects[0] ??
      "science"
  );

  const activeSubject = useMemo(
    () => subjectsForClass.find((s) => s.id === subjectId) ?? subjectsForClass[0],
    [subjectsForClass, subjectId]
  );

  const [chapterId, setChapterId] = useState<string>(
    existingSession?.chapterId ??
      initialChapterMatch?.chapter.id ??
      activeSubject?.chapters[0]?.id ??
      ""
  );

  const activeChapter = useMemo(
    () =>
      activeSubject?.chapters.find((c) => c.id === chapterId) ??
      activeSubject?.chapters[0],
    [activeSubject, chapterId]
  );

  const [mode, setMode] = useState<TeachingMode>("teach_me");
  const [sessionId, setSessionId] = useState<string>(
    () => existingSession?.id ?? `sess-${Date.now()}`
  );
  const [messages, setMessages] = useState<StoredChatMessage[]>(
    existingSession?.messages ?? []
  );
  const [composerText, setComposerText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [showLeftPanel, setShowLeftPanel] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});

  // Image doubt attachment state
  const [attachedImage, setAttachedImage] = useState<{
    name: string;
    mimeType: "image/png" | "image/jpeg" | "image/webp";
    base64: string;
    previewUrl: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Voice capabilities
  const [speechInSupported] = useState(() => isSpeechRecognitionSupported());
  const [speechOutSupported] = useState(() => isSpeechSynthesisSupported());
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState(1);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  if (!profile || !user || !activeSubject || !activeChapter) return null;

  const planId = (profile.subscription?.planId ?? "free") as PlanTier;
  const dailyLimit = getDailyMessageLimit(planId);
  const usedToday = profile.aiMessagesToday ?? 0;

  const subjectWeaknesses = (profile.weaknesses ?? [])
    .filter((w) => w.subjectId === subjectId)
    .map((w) => w.topic);

  const suggestedQuestions = [
    `Explain ${activeChapter.title.en} in simple words`,
    activeChapter.objectives[0]
      ? `Help me understand: ${activeChapter.objectives[0]}`
      : `Give me an example from ${activeChapter.title.en}`,
    `Quiz me with 1 practice question on ${activeChapter.title.en}`,
  ];

  async function sendPrompt(promptText: string, replaceLastAssistant = false) {
    if (!user || !profile || !activeSubject || !activeChapter) return;
    const trimmed = promptText.trim();
    if (!trimmed && !attachedImage) return;

    setErrorMsg(null);
    setToastMsg(null);

    const userText = trimmed || "Please help me solve the problem in this image step by step.";
    const baseHistory = replaceLastAssistant
      ? messages.slice(0, Math.max(0, messages.length - 1))
      : [
          ...messages,
          {
            id: nextTurnId("msg-u"),
            role: "user" as const,
            content: attachedImage ? `${userText}\n[Attached image: ${attachedImage.name}]` : userText,
            timestamp: new Date().toISOString(),
          },
        ];

    setMessages(baseHistory);
    if (!replaceLastAssistant) {
      setComposerText("");
    }
    setSending(true);

    try {
      const res = await fetch("/api/teacher/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          planId,
          usedToday,
          board: profile.preferences.board,
          classLevel,
          language,
          subjectId,
          chapterId: activeChapter.id,
          learningLevel: profile.preferences.learningLevel,
          mode,
          weakTopics: subjectWeaknesses,
          messages: baseHistory.slice(-10).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          ...(attachedImage
            ? {
                imageBase64: attachedImage.base64,
                imageMimeType: attachedImage.mimeType,
              }
            : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Your AI teacher is temporarily unavailable.");
        return;
      }

      const aiTurn: StoredChatMessage = {
        id: nextTurnId("msg-a"),
        role: "assistant",
        content: data.reply,
        mode,
        sourceChapter: data.sourceChapter,
        timestamp: new Date().toISOString(),
      };

      const nextMessages = [...baseHistory, aiTurn];
      setMessages(nextMessages);
      setAttachedImage(null);

      await saveTeacherSessionTurn({
        uid: user.uid,
        incrementAiUsage: true,
        session: {
          id: sessionId,
          classLevel,
          subjectId,
          chapterId: activeChapter.id,
          chapterTitle: activeChapter.title.en,
          messages: nextMessages,
          updatedAt: new Date().toISOString(),
        },
        memoryItem: {
          id: `mem-${activeChapter.id}`,
          subjectId,
          chapterId: activeChapter.id,
          topic: activeChapter.title.en,
          status: "studied",
          updatedAt: new Date().toISOString(),
        },
      });
      await refreshProfile();
    } catch {
      setErrorMsg("Network issue while contacting your AI teacher. Please retry.");
    } finally {
      setSending(false);
    }
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMsg("Please upload a PNG, JPG, or WEBP image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrorMsg("Image is too large. Please choose an image under 4 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.split(",")[1] || "";
      setAttachedImage({
        name: file.name,
        mimeType: file.type as "image/png" | "image/jpeg" | "image/webp",
        base64,
        previewUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
  }

  function handleToggleVoiceInput() {
    if (!speechInSupported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = createSpeechRecognition(language);
    if (!rec) return;
    recognitionRef.current = rec;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setComposerText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  }

  async function handleCopy(msg: StoredChatMessage) {
    await navigator.clipboard.writeText(msg.content);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  async function handleSaveExplanation(msg: StoredChatMessage) {
    if (!user || !activeChapter) return;
    await saveStudentItem(user.uid, {
      id: `saved-${msg.id}`,
      kind: "explanation",
      subjectId,
      chapterId: activeChapter.id,
      title: `${activeChapter.title.en} (${msg.mode || "Explanation"})`,
      content: msg.content,
      createdAt: new Date().toISOString(),
    });
    setSavedIds((prev) => ({ ...prev, [msg.id]: true }));
    setToastMsg("Explanation saved to Saved Questions & Notes.");
    await refreshProfile();
  }

  async function handleReportIncorrect(msg: StoredChatMessage) {
    if (!user || !profile) return;
    await submitSupportOrFlagTicket({
      userId: user.uid,
      userEmail: profile.email,
      kind: "flagged_ai_response",
      subject: `Flagged explanation in ${classLevel} ${subjectId} (${activeChapter.title.en})`,
      details: msg.content.slice(0, 1200),
    });
    setReportedIds((prev) => ({ ...prev, [msg.id]: true }));
    setToastMsg("Thank you—this explanation has been flagged for review.");
  }

  function handleFeedbackVote(msgId: string, vote: "up" | "down") {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, helpful: vote } : m))
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Top Toolbar: Chapter, Modes & Mobile Panel Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowLeftPanel((v) => !v)}
            className="lg:hidden"
          >
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
            <span>Chapter</span>
          </Button>

          <Badge variant="primary">
            {classLevel} • {activeSubject.title[language]}
          </Badge>
          <span className="text-sm font-semibold text-[var(--text-primary)] font-hindi-safe">
            Ch {activeChapter.number}: {activeChapter.title[language]}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">
            Daily messages: <strong>{usedToday}</strong> / {dailyLimit}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowRightPanel((v) => !v)}
            className="lg:hidden"
          >
            <PanelRight className="h-4 w-4" aria-hidden="true" />
            <span>Context</span>
          </Button>
        </div>
      </div>

      {/* 7 Teaching Modes Bar */}
      <div
        role="tablist"
        aria-label="AI Teaching Modes"
        className="flex flex-wrap gap-2 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-2"
      >
        {(Object.keys(teachingModeMetadata) as TeachingMode[]).map((modeKey) => {
          const info = teachingModeMetadata[modeKey];
          const active = mode === modeKey;
          return (
            <button
              key={modeKey}
              role="tab"
              type="button"
              aria-selected={active}
              title={info.description}
              onClick={() => setMode(modeKey)}
              className={cn(
                "min-h-[38px] rounded-[var(--radius-md)] px-3 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-[var(--bg-main)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              )}
            >
              {info.label}
            </button>
          );
        })}
      </div>

      {/* Main 3-Panel Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Panel: Subject & Chapter Selector */}
        <aside
          className={cn(
            "lg:col-span-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-4 h-fit",
            showLeftPanel ? "block" : "hidden lg:block"
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Lesson Selector</h2>
            <button
              type="button"
              onClick={() => {
                setSessionId(`sess-${Date.now()}`);
                setMessages([]);
              }}
              className="text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              New Chat
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="t-class" className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Class
              </label>
              <select
                id="t-class"
                value={classLevel}
                onChange={(e) => {
                  const nextCls = e.target.value as ClassOption;
                  setClassLevel(nextCls);
                  const nextSubs = getSubjectsForClass(nextCls);
                  const nextSub = nextSubs.find((s) => s.id === subjectId) ?? nextSubs[0];
                  if (nextSub) {
                    setSubjectId(nextSub.id);
                    setChapterId(nextSub.chapters[0]?.id ?? "");
                  }
                }}
                className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10</option>
              </select>
            </div>

            <div>
              <label htmlFor="t-subject" className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Subject
              </label>
              <select
                id="t-subject"
                value={subjectId}
                onChange={(e) => {
                  const nextId = e.target.value as SubjectId;
                  setSubjectId(nextId);
                  const match = subjectsForClass.find((s) => s.id === nextId);
                  if (match?.chapters[0]) {
                    setChapterId(match.chapters[0].id);
                  }
                }}
                className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                {subjectsForClass.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title[language]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="t-chapter" className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
                Chapter
              </label>
              <select
                id="t-chapter"
                value={activeChapter.id}
                onChange={(e) => setChapterId(e.target.value)}
                className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                {activeSubject.chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Ch {ch.number}: {ch.title[language]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        {/* Center Conversation Area */}
        <section className="lg:col-span-6 flex min-h-[540px] flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)]">
          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            {messages.length === 0 ? (
              <div className="space-y-4 py-6">
                <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{teachingModeMetadata[mode].label} Mode</span>
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--text-primary)] font-hindi-safe">
                    Hi {profile.name || "there"}! Ask any question about{" "}
                    <strong>{activeChapter.title[language]}</strong>—or pick one below to get started.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--text-muted)]">Suggested questions</p>
                  {suggestedQuestions.map((sq, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendPrompt(sq)}
                      className="block w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] px-3.5 py-2.5 text-left text-xs sm:text-sm text-[var(--text-primary)] hover:border-[var(--color-primary)]/40 hover:bg-[var(--bg-subtle)] cursor-pointer font-hindi-safe"
                    >
                      {sq}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === "user";
                const isLastAssistant = !isUser && idx === messages.length - 1;

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-1.5",
                      isUser ? "items-end" : "items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[92%] rounded-[var(--radius-lg)] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap font-hindi-safe",
                        isUser
                          ? "rounded-tr-sm bg-[var(--color-primary)] text-white"
                          : "rounded-tl-sm border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                      )}
                    >
                      {msg.content}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] text-[var(--text-muted)]">
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>

                      {!isUser && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg)}
                            aria-label="Copy response"
                            className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            {copiedId === msg.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            <span>{copiedId === msg.id ? "Copied" : "Copy"}</span>
                          </button>

                          {isLastAssistant && (
                            <button
                              type="button"
                              disabled={sending}
                              onClick={() => {
                                const lastUser = [...messages]
                                  .reverse()
                                  .find((m) => m.role === "user");
                                if (lastUser) sendPrompt(lastUser.content, true);
                              }}
                              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>Regenerate</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleFeedbackVote(msg.id, "up")}
                            aria-label="Helpful"
                            className={cn(
                              "inline-flex items-center gap-0.5 hover:text-[var(--color-success)] cursor-pointer",
                              msg.helpful === "up" && "text-[var(--color-success)]"
                            )}
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleFeedbackVote(msg.id, "down")}
                            aria-label="Not helpful"
                            className={cn(
                              "inline-flex items-center gap-0.5 hover:text-[var(--color-warning)] cursor-pointer",
                              msg.helpful === "down" && "text-[var(--color-warning)]"
                            )}
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSaveExplanation(msg)}
                            disabled={savedIds[msg.id]}
                            className="inline-flex items-center gap-1 hover:text-[var(--color-primary)] cursor-pointer"
                          >
                            <Bookmark className="h-3 w-3" />
                            <span>{savedIds[msg.id] ? "Saved" : "Save"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleReportIncorrect(msg)}
                            disabled={reportedIds[msg.id]}
                            className="inline-flex items-center gap-1 hover:text-[var(--color-error)] cursor-pointer"
                          >
                            <Flag className="h-3 w-3" />
                            <span>{reportedIds[msg.id] ? "Reported" : "Report"}</span>
                          </button>

                          {speechOutSupported && (
                            <button
                              type="button"
                              onClick={() => {
                                if (speakingId === msg.id) {
                                  stopSpeaking();
                                  setSpeakingId(null);
                                } else {
                                  setSpeakingId(msg.id);
                                  speakText({
                                    text: msg.content,
                                    language,
                                    rate: speechRate,
                                    onEnd: () => setSpeakingId(null),
                                  });
                                }
                              }}
                              className="inline-flex items-center gap-1 hover:text-[var(--color-primary)] cursor-pointer"
                            >
                              {speakingId === msg.id ? (
                                <VolumeX className="h-3 w-3" />
                              ) : (
                                <Volume2 className="h-3 w-3" />
                              )}
                              <span>{speakingId === msg.id ? "Stop" : "Listen"}</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
                <span>Your AI teacher is thinking step by step...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Alerts */}
          {(errorMsg || toastMsg) && (
            <div className="px-4 pb-2">
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-[var(--color-error)]" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {toastMsg && (
                <div
                  role="status"
                  className="rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  {toastMsg}
                </div>
              )}
            </div>
          )}

          {/* Composer */}
          <div className="border-t border-[var(--border-default)] p-3 sm:p-4 space-y-2.5">
            {attachedImage && (
              <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] px-3 py-2 text-xs">
                <span className="truncate font-medium">Attached: {attachedImage.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachedImage(null)}
                  aria-label="Remove attached image"
                  className="text-[var(--text-muted)] hover:text-[var(--color-error)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageSelect}
                className="sr-only"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Attach question image (PNG, JPG, WEBP up to 4MB)"
                aria-label="Attach question image"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleToggleVoiceInput}
                disabled={!speechInSupported}
                title={
                  speechInSupported
                    ? listening
                      ? "Stop voice input"
                      : "Speak your doubt"
                    : "Voice input is not supported in this browser"
                }
                aria-label="Voice input"
                className={cn(
                  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border bg-[var(--bg-main)] cursor-pointer disabled:opacity-40",
                  listening
                    ? "border-[var(--color-error)] text-[var(--color-error)]"
                    : "border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                )}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <textarea
                rows={2}
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendPrompt(composerText);
                  }
                }}
                placeholder="Ask a doubt or explain what you tried... (Enter to send)"
                aria-label="Message to AI Teacher"
                className="min-h-[44px] flex-1 resize-none rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] font-hindi-safe"
              />

              <Button
                type="button"
                disabled={sending || (!composerText.trim() && !attachedImage)}
                onClick={() => sendPrompt(composerText)}
                aria-label="Send message"
                className="h-11 px-4"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>

        {/* Right Panel: Learning Context & Voice Speed */}
        <aside
          className={cn(
            "lg:col-span-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-4 h-fit",
            showRightPanel ? "block" : "hidden lg:block"
          )}
        >
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Learning Context</h2>

          <div className="space-y-2 text-xs text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">Chapter Objectives</p>
            <ul className="list-disc space-y-1 pl-4 font-hindi-safe">
              {activeChapter.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[var(--border-default)] pt-3 space-y-2 text-xs">
            <p className="font-semibold text-[var(--text-primary)]">Topics Under Review</p>
            {subjectWeaknesses.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {subjectWeaknesses.map((w, idx) => (
                  <Badge key={idx} variant="warning">
                    {w}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-[var(--text-muted)]">
                No weak topics flagged for this subject yet.
              </p>
            )}
          </div>

          {speechOutSupported && (
            <div className="border-t border-[var(--border-default)] pt-3 space-y-2 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">Voice Playback Speed</p>
              <div className="flex gap-1.5">
                {[0.85, 1, 1.2].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeechRate(rate)}
                    className={cn(
                      "min-h-[32px] flex-1 rounded-[var(--radius-sm)] border text-xs font-medium cursor-pointer",
                      speechRate === rate
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "border-[var(--border-default)] bg-[var(--bg-main)]"
                    )}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
