import { NextResponse } from "next/server";
import { z } from "zod";
import { getExamSubjectById } from "@/lib/exam-intelligence/curriculum-2027";
import type { ExamClassLevel } from "@/lib/exam-intelligence/types";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  explainParagraphToQuestionsRelationship,
  findParagraphById,
  mapParagraphToHistoricalQuestions,
  type NcertParagraph,
  type ParagraphIntelligencePayload,
} from "@/services/exam-intelligence";

async function buildIntelligenceResponse(params: {
  paragraph: NcertParagraph;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  useAi: boolean;
}): Promise<ParagraphIntelligencePayload> {
  const { mappings, matchedConcepts } = mapParagraphToHistoricalQuestions({
    paragraph: params.paragraph,
    classLevel: params.classLevel,
    subjectId: params.subjectId,
    chapterId: params.chapterId,
    maxResults: 15,
  });

  const rel = await explainParagraphToQuestionsRelationship({
    paragraph: params.paragraph,
    chapterName: params.chapterName,
    subjectName: params.subjectName,
    mappings,
    useAi: params.useAi,
  });

  return {
    paragraph: params.paragraph,
    chapterName: params.chapterName,
    subjectName: params.subjectName,
    classLevel: params.classLevel,
    matchedConcepts,
    mappedQuestions: mappings,
    aiRelationshipExplanation: rel.explanation,
    explanationSource: rel.source,
    importantKeywords: rel.importantKeywords,
    commonMistakes: rel.commonMistakes,
  };
}

export async function GET(
  request: Request,
  context: { params: Promise<{ paragraphId: string }> }
) {
  const { paragraphId } = await context.params;
  const { searchParams } = new URL(request.url);
  const useAi = searchParams.get("ai") !== "0";

  const found = findParagraphById(paragraphId);
  if (!found) {
    return NextResponse.json(
      { error: "Paragraph ID was not found in the indexed NCERT catalog." },
      { status: 404 }
    );
  }

  const payload = await buildIntelligenceResponse({
    paragraph: found.paragraph,
    classLevel: found.content.document.classLevel,
    subjectId: found.content.document.subjectId,
    subjectName: found.content.document.subjectName,
    chapterId: found.content.document.chapterId,
    chapterName: found.content.document.chapterName,
    useAi,
  });

  return NextResponse.json(payload);
}

const postSchema = z.object({
  classLevel: z.enum(["Class 10", "Class 12"]),
  subjectId: z.string().min(2).max(60),
  chapterId: z.string().min(2).max(80),
  useAi: z.boolean().default(true),
  paragraph: z.object({
    paragraphId: z.string().min(2).max(160),
    chapterId: z.string().min(2).max(80),
    sectionId: z.string().max(160),
    sectionNumber: z.string().max(40),
    sectionTitle: z.string().max(300),
    pageNumber: z.number().int().min(1).max(400),
    orderIndex: z.number().int().min(0),
    contentKind: z.enum([
      "paragraph", "heading", "definition", "formula", "theorem",
      "reaction", "table", "diagram", "list", "example",
    ]),
    textContent: z.string().min(5).max(8000),
    language: z.enum(["English", "Hindi"]),
    boundingRect: z.object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
    }),
    textOffsets: z.object({ start: z.number(), end: z.number() }),
    associatedConcepts: z.array(z.string()),
    formulaDisplay: z.string().optional(),
  }),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ paragraphId: string }> }
) {
  const { paragraphId } = await context.params;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit({
    key: `ncert-para-intel:${ip}`,
    maxRequests: 40,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid paragraph intelligence request." },
        { status: 400 }
      );
    }

    const { classLevel, subjectId, chapterId, useAi, paragraph } = parsed.data;
    const subject = getExamSubjectById(subjectId);
    if (!subject || subject.classLevel !== classLevel) {
      return NextResponse.json({ error: "Invalid subject/class combination." }, { status: 400 });
    }
    const chapter = subject.chapters.find((c) => c.id === chapterId);

    const payload = await buildIntelligenceResponse({
      paragraph: { ...paragraph, paragraphId },
      classLevel,
      subjectId,
      subjectName: subject.name,
      chapterId,
      chapterName: chapter?.nameEn || chapterId,
      useAi,
    });

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { error: "Failed to analyze paragraph intelligence." },
      { status: 500 }
    );
  }
}
