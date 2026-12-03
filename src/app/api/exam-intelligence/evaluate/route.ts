import { NextResponse } from "next/server";
import { z } from "zod";
import { getAIProvider } from "@/lib/ai/ai-provider";
import { getAllQuestions } from "@/lib/exam-intelligence/question-store";
import { checkRateLimit } from "@/lib/security/rate-limit";

const evaluateSchema = z.object({
  uid: z.string().min(2).max(128).optional(),
  classLevel: z.enum(["Class 10", "Class 12"]),
  subjectId: z.string().min(2).max(60),
  subjectName: z.string().min(2).max(120),
  testMode: z.enum(["chapter", "subject", "full_mock", "predicted_only"]),
  items: z
    .array(
      z.object({
        questionId: z.string(),
        questionText: z.string(),
        topic: z.string(),
        marks: z.number().int().min(1).max(8),
        studentAnswer: z.string().max(4000),
        referenceAnswer: z.string().optional(),
        hasOfficialMarkingScheme: z.boolean().optional(),
      })
    )
    .min(1)
    .max(40),
});

function computeKeywordRubricScore(params: {
  studentAnswer: string;
  referenceAnswer: string;
  maxMarks: number;
}): { marks: number; feedback: string } {
  const ans = params.studentAnswer.trim().toLowerCase();
  if (!ans) {
    return {
      marks: 0,
      feedback: "No answer submitted. Review the reference solution and key NCERT terms.",
    };
  }

  const refTokens = Array.from(
    new Set(
      params.referenceAnswer
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4)
    )
  ).slice(0, 12);

  if (refTokens.length === 0) {
    const lenRatio = Math.min(1, ans.length / (params.maxMarks * 45));
    const marks = Math.round(params.maxMarks * lenRatio * 2) / 2;
    return {
      marks,
      feedback: "Evaluated by response completeness (no official marking scheme matched).",
    };
  }

  const hits = refTokens.filter((tok) => ans.includes(tok)).length;
  const ratio = Math.min(1, hits / Math.max(2, Math.min(5, refTokens.length)));
  const rawMarks = Math.round(params.maxMarks * ratio * 2) / 2;
  return {
    marks: Math.min(params.maxMarks, rawMarks),
    feedback: `Matched ${hits}/${refTokens.length} reference key concepts. ${
      ratio >= 0.7 ? "Good coverage of required points." : "Include more specific CBSE marking keywords."
    }`,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = evaluateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid test evaluation submission." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const rate = checkRateLimit({
      key: `exam-eval:${data.uid || "anon"}`,
      maxRequests: 15,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Please wait ${rate.retryAfterSeconds}s before submitting again.` },
        { status: 429 }
      );
    }

    const allQuestions = getAllQuestions();
    const qMap = new Map(allQuestions.map((q) => [q.id, q]));

    const evaluatedItems = await Promise.all(
      data.items.map(async (item) => {
        const stored = qMap.get(item.questionId);
        const officialRef = stored?.officialAnswer?.answerText || item.referenceAnswer || "";
        const isOfficialScheme = Boolean(
          stored?.officialAnswer?.sourceType === "official_marking_scheme" ||
            item.hasOfficialMarkingScheme
        );

        let earned = 0;
        let feedback = "";
        let evaluationSource: "official_marking_scheme" | "ai_estimate" | "rubric_estimate" =
          isOfficialScheme ? "official_marking_scheme" : "rubric_estimate";

        const ai = getAIProvider();
        if (item.studentAnswer.trim() && ai.isConfigured() && data.items.length <= 15) {
          try {
            const res = await ai.generate({
              systemPrompt: [
                `You are a CBSE ${data.classLevel} ${data.subjectName} board exam grader.`,
                isOfficialScheme
                  ? "Grade strictly against the provided Official CBSE Marking Scheme points."
                  : "Provide a transparent rubric estimate (clearly not an official CBSE key).",
                `Maximum marks for this question: ${item.marks}.`,
                'Return ONLY JSON: {"awardedMarks": number, "feedback": string}.',
              ].join("\n"),
              messages: [
                {
                  role: "user",
                  content: `Question: ${item.questionText}\nReference/Scheme: ${
                    officialRef || "Use 2026-27 NCERT rubric"
                  }\nStudent Answer: ${item.studentAnswer}`,
                },
              ],
              temperature: 0.15,
              maxOutputTokens: 350,
              timeoutMs: 12_000,
            });
            const cleaned = res.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
            const parsedRes = JSON.parse(cleaned) as {
              awardedMarks?: number;
              feedback?: string;
            };
            if (typeof parsedRes.awardedMarks === "number") {
              earned = Math.max(0, Math.min(item.marks, parsedRes.awardedMarks));
              feedback = parsedRes.feedback || "Evaluated against CBSE rubric.";
              evaluationSource = isOfficialScheme ? "official_marking_scheme" : "ai_estimate";
            } else {
              const fallback = computeKeywordRubricScore({
                studentAnswer: item.studentAnswer,
                referenceAnswer: officialRef,
                maxMarks: item.marks,
              });
              earned = fallback.marks;
              feedback = fallback.feedback;
            }
          } catch {
            const fallback = computeKeywordRubricScore({
              studentAnswer: item.studentAnswer,
              referenceAnswer: officialRef,
              maxMarks: item.marks,
            });
            earned = fallback.marks;
            feedback = fallback.feedback;
          }
        } else {
          const fallback = computeKeywordRubricScore({
            studentAnswer: item.studentAnswer,
            referenceAnswer: officialRef,
            maxMarks: item.marks,
          });
          earned = fallback.marks;
          feedback = fallback.feedback;
        }

        return {
          questionId: item.questionId,
          topic: item.topic,
          maxMarks: item.marks,
          earnedMarks: earned,
          isCorrect: earned >= item.marks * 0.6,
          referenceAnswer: officialRef || "Refer to NCERT chapter rubric.",
          feedback,
          evaluationLabel:
            evaluationSource === "official_marking_scheme"
              ? "Graded using Official CBSE Marking Scheme reference"
              : "AI/Rubric-based estimate — not an official CBSE marking check",
        };
      })
    );

    const earnedMarks = evaluatedItems.reduce((s, x) => s + x.earnedMarks, 0);
    const maxMarks = evaluatedItems.reduce((s, x) => s + x.maxMarks, 0);
    const correctCount = evaluatedItems.filter((x) => x.isCorrect).length;
    const accuracyPct = maxMarks > 0 ? Math.round((earnedMarks / maxMarks) * 100) : 0;

    // Aggregate weak topics (< 60% marks earned)
    const topicBuckets = new Map<string, { earned: number; max: number; missed: number }>();
    for (const item of evaluatedItems) {
      const cur = topicBuckets.get(item.topic) || { earned: 0, max: 0, missed: 0 };
      cur.earned += item.earnedMarks;
      cur.max += item.maxMarks;
      if (!item.isCorrect) cur.missed += 1;
      topicBuckets.set(item.topic, cur);
    }

    const weakTopics = Array.from(topicBuckets.entries())
      .map(([topic, stats]) => ({
        topic,
        accuracyPct: stats.max > 0 ? Math.round((stats.earned / stats.max) * 100) : 0,
        missedCount: stats.missed,
      }))
      .filter((t) => t.accuracyPct < 70 || t.missedCount > 0)
      .sort((a, b) => a.accuracyPct - b.accuracyPct);

    return NextResponse.json({
      attemptId: `attempt-${Date.now()}`,
      classLevel: data.classLevel,
      subjectId: data.subjectId,
      subjectName: data.subjectName,
      testMode: data.testMode,
      totalQuestions: evaluatedItems.length,
      correctCount,
      earnedMarks: Number(earnedMarks.toFixed(1)),
      maxMarks,
      accuracyPct,
      weakTopics,
      items: evaluatedItems,
      completedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to evaluate practice test right now." },
      { status: 500 }
    );
  }
}
