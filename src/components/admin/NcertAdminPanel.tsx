"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Cpu, Database, FilePlus2, RefreshCw, XCircle } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MlModelsEvaluationReport } from "@/services/exam-intelligence/types";

interface NcertAdminPayload {
  hygiene: {
    totalRaw: number;
    cleanCount: number;
    noisyOrGarbledCount: number;
    indexedDocumentsCount: number;
  };
  mlReport: MlModelsEvaluationReport;
  activeModelOverride?: { activeModelId?: string } | null;
  mappingReports: Array<{
    id: string;
    paragraphId: string;
    questionId: string;
    chapterId: string;
    reason: string;
    status: string;
    createdAt: string;
  }>;
  customDocuments: Array<{
    documentId: string;
    classLevel: string;
    subjectId: string;
    chapterNumber: number;
    chapterName: string;
    medium: string;
    officialSourceUrl: string;
  }>;
}

export function NcertAdminPanel() {
  const { user } = useAuth();
  const [data, setData] = useState<NcertAdminPayload | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [srcClass, setSrcClass] = useState<"Class 10" | "Class 12">("Class 10");
  const [srcSubject, setSrcSubject] = useState("c10-math-standard");
  const [srcChapterNum, setSrcChapterNum] = useState(1);
  const [srcChapterName, setSrcChapterName] = useState("");
  const [srcMedium, setSrcMedium] = useState<"English" | "Hindi">("English");
  const [srcUrl, setSrcUrl] = useState("https://ncert.nic.in/textbook.php");

  const fetchAdminData = useCallback(async () => {
    if (!user) return null;
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/ncert-intelligence", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        return (await res.json()) as NcertAdminPayload;
      }
    } catch {
      // Ignore if admin endpoint unavailable
    }
    return null;
  }, [user]);

  const loadData = useCallback(async () => {
    const json = await fetchAdminData();
    if (json) setData(json);
  }, [fetchAdminData]);

  useEffect(() => {
    let cancelled = false;
    fetchAdminData().then((json) => {
      if (!cancelled && json) setData(json);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAdminData]);

  async function postAction(payload: Record<string, unknown>, msg: string) {
    if (!user) return;
    setStatusMsg(null);
    const token = await user.getIdToken();
    const res = await fetch("/api/admin/ncert-intelligence", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      setStatusMsg(msg);
      await loadData();
    } else {
      setStatusMsg(json.error || "Action failed.");
    }
  }

  if (!data) return null;

  const activeModelId =
    data.activeModelOverride?.activeModelId || data.mlReport.activeProductionModelId;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Database className="h-4 w-4 text-[var(--color-primary)]" />
                <span>NCERT Intelligence Data Quality &amp; ML Model Governance</span>
              </CardTitle>
              <CardDescription>
                Manage official NCERT sources, review flagged paragraph-PYQ mappings, and govern ML model versions.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={loadData}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {statusMsg && (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--color-primary-soft)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
              {statusMsg}
            </div>
          )}

          {/* Data Quality KPIs */}
          <div className="grid gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
              <p className="text-[var(--text-muted)]">Clean Verified PYQs</p>
              <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                {data.hygiene.cleanCount}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
              <p className="text-[var(--text-muted)]">Excluded Noisy / PUA</p>
              <p className="mt-1 text-lg font-bold text-amber-600">
                {data.hygiene.noisyOrGarbledCount}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
              <p className="text-[var(--text-muted)]">CBSE Source Docs</p>
              <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                {data.hygiene.indexedDocumentsCount}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
              <p className="text-[var(--text-muted)]">Active ML Model</p>
              <p className="mt-1 text-sm font-bold text-[var(--color-primary)]">
                {activeModelId}
              </p>
            </div>
          </div>

          {/* Model Comparison & Rollback */}
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              <Cpu className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              Model Versions &amp; Rollback
            </h4>
            <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-default)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-3 py-2">Model</th>
                    <th className="px-3 py-2">P@5</th>
                    <th className="px-3 py-2">P@10</th>
                    <th className="px-3 py-2">Brier</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {data.mlReport.models.map((m) => {
                    const isCurrent = m.modelId === activeModelId;
                    return (
                      <tr key={m.modelId}>
                        <td className="px-3 py-2 font-semibold">{m.displayName}</td>
                        <td className="px-3 py-2 font-mono">{m.precisionAt5}</td>
                        <td className="px-3 py-2 font-mono">{m.precisionAt10}</td>
                        <td className="px-3 py-2 font-mono">{m.brierScore}</td>
                        <td className="px-3 py-2">
                          <Badge variant={isCurrent ? "success" : "default"}>
                            {isCurrent ? "Active" : m.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-right">
                          {!isCurrent && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                postAction(
                                  { action: "set_active_model", modelId: m.modelId },
                                  `Switched active predictor model to ${m.displayName}.`
                                )
                              }
                            >
                              Activate / Rollback
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Authorised NCERT Source */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!srcChapterName.trim()) return;
              postAction(
                {
                  action: "add_authorised_source",
                  classLevel: srcClass,
                  subjectId: srcSubject,
                  chapterNumber: srcChapterNum,
                  chapterName: srcChapterName.trim(),
                  medium: srcMedium,
                  officialSourceUrl: srcUrl.trim(),
                  licenseNote: "Official NCERT external portal link verified by Admin",
                },
                "Added authorised NCERT source record."
              );
              setSrcChapterName("");
            }}
            className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3.5 space-y-2.5"
          >
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <FilePlus2 className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              Add Authorised Official NCERT Source
            </p>
            <div className="grid gap-2 sm:grid-cols-3 text-xs">
              <select
                value={srcClass}
                onChange={(e) => setSrcClass(e.target.value as "Class 10" | "Class 12")}
                className="h-9 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2"
              >
                <option value="Class 10">Class 10</option>
                <option value="Class 12">Class 12</option>
              </select>
              <input
                type="text"
                value={srcSubject}
                onChange={(e) => setSrcSubject(e.target.value)}
                placeholder="Subject ID (e.g. c10-science)"
                className="h-9 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5"
              />
              <select
                value={srcMedium}
                onChange={(e) => setSrcMedium(e.target.value as "English" | "Hindi")}
                className="h-9 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
            <div className="grid gap-2 sm:grid-cols-3 text-xs">
              <input
                type="number"
                min={1}
                max={30}
                value={srcChapterNum}
                onChange={(e) => setSrcChapterNum(Number(e.target.value))}
                placeholder="Ch #"
                className="h-9 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5"
              />
              <input
                type="text"
                value={srcChapterName}
                onChange={(e) => setSrcChapterName(e.target.value)}
                placeholder="Chapter Name"
                className="h-9 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5"
              />
              <input
                type="url"
                value={srcUrl}
                onChange={(e) => setSrcUrl(e.target.value)}
                placeholder="https://ncert.nic.in/..."
                className="h-9 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              Register Authorised Source
            </Button>
          </form>

          {/* Paragraph Mapping Review Queue */}
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Flagged Paragraph–PYQ Mapping Reviews ({data.mappingReports.length})
            </h4>
            {data.mappingReports.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No unverified student mapping reports pending.
              </p>
            ) : (
              <div className="space-y-2">
                {data.mappingReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs"
                  >
                    <div>
                      <Badge
                        variant={
                          rep.status === "pending"
                            ? "warning"
                            : rep.status === "approved_removal"
                              ? "success"
                              : "default"
                        }
                      >
                        {rep.status}
                      </Badge>
                      <span className="ml-2 font-mono text-[11px]">
                        {rep.paragraphId} → {rep.questionId}
                      </span>
                      <p className="mt-1 text-[var(--text-secondary)]">{rep.reason}</p>
                    </div>
                    {rep.status === "pending" && (
                      <div className="flex gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            postAction(
                              {
                                action: "review_mapping_report",
                                reportId: rep.id,
                                decision: "approved_removal",
                              },
                              "Approved mapping removal."
                            )
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            postAction(
                              {
                                action: "review_mapping_report",
                                reportId: rep.id,
                                decision: "rejected_report",
                              },
                              "Kept original mapping."
                            )
                          }
                        >
                          <XCircle className="h-3.5 w-3.5 text-red-600" />
                          <span>Reject</span>
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
