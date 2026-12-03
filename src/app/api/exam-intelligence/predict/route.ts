import { NextResponse } from "next/server";
import { z } from "zod";
import { getAIProvider } from "@/lib/ai/ai-provider";
import { getActive2027Chapters, getExamSubjectById } from "@/lib/exam-intelligence/curriculum-2027";
import { buildBaselinePredictionReport } from "@/lib/exam-intelligence/predictor-engine";
import { checkRateLimit } from "@/lib/security/rate-limit";

const predictSchema = z.object({
  uid: z.string().min(2).max(128).optional(),
  classLevel: z.enum(["Class 10", "Class 12"]),
  subjectId: z.string().min(2).max(60),
  chapterId: z.string().min(2).max(80),
  topicFilter: z.string().max(120).optional(),
  medium: z.enum(["English", "Hindi"]).default("English"),
  requestedCount: z.number().int().min(1).max(30).default(10),
  useAiSynthesis: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = predictSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid prediction configuration." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const rate = checkRateLimit({
      key: `exam-predict:${data.uid || "anon"}`,
      maxRequests: 12,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Please wait ${rate.retryAfterSeconds}s before running another prediction.` },
        { status: 429 }
      );
    }

    const subject = getExamSubjectById(data.subjectId);
    if (!subject || subject.classLevel !== data.classLevel) {
      return NextResponse.json(
        { error: "Selected subject does not match the selected CBSE class." },
        { status: 400 }
      );
    }

    if (!subject.supportedMediums.includes(data.medium)) {
      return NextResponse.json(
        { error: `${subject.name} is not offered in ${data.medium} medium in the CBSE catalog.` },
        { status: 400 }
      );
    }

    const report = buildBaselinePredictionReport({
      classLevel: data.classLevel,
      subjectId: data.subjectId,
      chapterId: data.chapterId,
      topicFilter: data.topicFilter,
      medium: data.medium,
      requestedCount: data.requestedCount,
    });

    const ai = getAIProvider();
    if (data.useAiSynthesis && ai.isConfigured()) {
      const chapters = getActive2027Chapters(data.subjectId);
      const chapter = chapters.find((c) => c.id === data.chapterId);
      const activeTopics =
        chapter?.topics
          .filter((t) => t.status !== "removed_from_2026_27")
          .map((t) => `${t.nameEn} (${t.id})`)
          .join(", ") || report.chapterName;

      const evidenceSummary = report.topRecurringConcepts
        .slice(0, 8)
        .map(
          (c) =>
            `- ${c.topic} (conceptId=${c.conceptId}): ${c.distinctBoardYears.length} board year(s) [${c.distinctBoardYears.join(", ")}], ${c.sqpOccurrences} SQP(s), avg ${c.averageMarks} marks`
        )
        .join("\n");

      const systemPrompt = [
        "You are a CBSE Board Exam Curriculum & Practice Question Author for the 2026-27 syllabus.",
        "CRITICAL RULES:",
        "1. Generate original, high-quality board-style practice questions strictly aligned with the 2026-27 CBSE syllabus.",
        "2. Do NOT promise or claim any question is guaranteed to appear in the board exam.",
        "3. Do NOT fabricate historical years or counts; reference only the verified conceptId values provided.",
        `4. Class: ${data.classLevel} | Subject: ${subject.name} (Code ${subject.code}) | Chapter: ${report.chapterName} | Medium: ${data.medium}.`,
        data.medium === "Hindi"
          ? "5. Write questions, answers, and step-by-step explanations in accurate Devanagari Hindi using proper NCERT terminology."
          : "5. Write clear English CBSE board-exam wording.",
        "Return ONLY a JSON array of objects with keys: topic, questionText, questionType (MCQ|Assertion-Reason|Very Short Answer|Short Answer|Long Answer|Case-Based|Competency-Based), suggestedMarks (1|2|3|4|5), inspiredByConceptId, answer, stepByStepExplanation.",
      ].join("\n");

      const promptCount = Math.min(data.requestedCount, 12);
      const userPrompt = [
        `Generate ${promptCount} distinct 2027 practice questions for chapter "${report.chapterName}"${data.topicFilter ? ` focusing on "${data.topicFilter}"` : ""}.`,
        `Active 2026-27 topics: ${activeTopics}`,
        `Verified historical concept evidence:\n${evidenceSummary || "Limited board archive rows for this chapter; align strictly with active 2026-27 NCERT topics."}`,
      ].join("\n\n");

      try {
        const aiRes = await ai.generate({
          systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
          temperature: 0.4,
          maxOutputTokens: 2500,
        });
        const cleaned = aiRes.text
          .replace(/^```json\s*/i, "")
          .replace(/```$/i, "")
          .trim();
        const items = JSON.parse(cleaned) as Array<{
          topic?: string;
          questionText?: string;
          questionType?: string;
          suggestedMarks?: number;
          inspiredByConceptId?: string;
          answer?: string;
          stepByStepExplanation?: string;
        }>;
        if (Array.isArray(items) && items.length > 0) {
          report.predictedQuestions = report.predictedQuestions.map((baseItem, idx) => {
            const gen = items[idx];
            if (!gen || !gen.questionText) return baseItem;
            return {
              ...baseItem,
              topic: gen.topic || baseItem.topic,
              questionText: gen.questionText,
              suggestedMarks:
                typeof gen.suggestedMarks === "number" &&
                gen.suggestedMarks >= 1 &&
                gen.suggestedMarks <= 6
                  ? gen.suggestedMarks
                  : baseItem.suggestedMarks,
              answer: gen.answer || baseItem.answer,
              stepByStepExplanation:
                gen.stepByStepExplanation || baseItem.stepByStepExplanation,
            };
          });
        }
      } catch {
        // Gracefully keep deterministic evidence-backed baseline questions
      }
    }

    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "Unable to generate prediction report right now." },
      { status: 500 }
    );
  }
}
