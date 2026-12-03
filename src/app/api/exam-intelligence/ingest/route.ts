import { NextResponse } from "next/server";
import { z } from "zod";
import { getExamSubjectById } from "@/lib/exam-intelligence/curriculum-2027";
import {
  discoverLiveOfficialLinks,
  OFFICIAL_CBSE_SOURCE_REGISTRY,
} from "@/lib/exam-intelligence/resource-collector";
import { getCoverageForSubject, getResourcesForSubject } from "@/lib/exam-intelligence/question-store";
import { isOfficialCbseUrl } from "@/lib/exam-intelligence/security";
import { verifyAdminRequest } from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const ingestSchema = z.object({
  classLevel: z.enum(["Class 10", "Class 12"]),
  subjectId: z.string().min(2).max(60),
  sourceUrl: z.string().url().optional(),
});

/**
 * GET /api/exam-intelligence/ingest?classLevel=...&subjectId=...
 * Returns indexed official CBSE resource registry, source endpoints, and missing coverage transparency.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const classLevel = (searchParams.get("classLevel") || "Class 10") as "Class 10" | "Class 12";
  const subjectId = searchParams.get("subjectId") || "c10-science";

  const resources = getResourcesForSubject({ classLevel, subjectId });
  const coverage = getCoverageForSubject(subjectId) ?? null;

  return NextResponse.json({
    sourceRegistry: OFFICIAL_CBSE_SOURCE_REGISTRY,
    resources,
    coverage,
  });
}

/**
 * POST /api/exam-intelligence/ingest
 * Admin-authenticated live CBSE discovery probe (SSRF-guarded, rate-limited).
 */
export async function POST(request: Request) {
  const authResult = await verifyAdminRequest(request.headers.get("authorization"));
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error, setupRequired: authResult.setupRequired ?? false },
      { status: authResult.status }
    );
  }

  const rate = checkRateLimit({
    key: `exam-ingest:${authResult.uid}`,
    maxRequests: 6,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Ingestion probe rate limited. Wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = ingestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid ingestion payload." }, { status: 400 });
    }

    const subject = getExamSubjectById(parsed.data.subjectId);
    if (!subject || subject.classLevel !== parsed.data.classLevel) {
      return NextResponse.json(
        { error: "Subject not found for selected CBSE class." },
        { status: 400 }
      );
    }

    const targetUrl =
      parsed.data.sourceUrl ||
      (parsed.data.classLevel === "Class 10"
        ? "https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html"
        : "https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html");

    const urlCheck = isOfficialCbseUrl(targetUrl);
    if (!urlCheck.valid) {
      return NextResponse.json(
        { error: urlCheck.reason || "Untrusted ingestion source URL." },
        { status: 403 }
      );
    }

    const discovered = await discoverLiveOfficialLinks({
      sourceUrl: targetUrl,
      classLevel: parsed.data.classLevel,
      subjectId: subject.id,
      subjectName: subject.name,
    });

    return NextResponse.json({
      jobId: `job-${Date.now()}`,
      status: "completed",
      sourceUrl: targetUrl,
      discoveredCount: discovered.length,
      discovered,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Live discovery failed." },
      { status: 502 }
    );
  }
}
