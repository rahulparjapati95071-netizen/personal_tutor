import {
  getActive2027Chapters,
  getExamSubjectById,
  getSubjectsForExamClass,
  SYLLABUS_VERSION_2027,
} from "@/lib/exam-intelligence/curriculum-2027";
import { getAllQuestions, getAllIndexedResources } from "@/lib/exam-intelligence/question-store";
import type {
  ExamChapterDefinition,
  ExamClassLevel,
  ExamSubjectCatalogItem,
  ExtractedPYQQuestion,
} from "@/lib/exam-intelligence/types";
import { isNoisyOrGarbledPyqText } from "../preprocessing/text-normalizer";
import type {
  AcademicSessionId,
  NcertDocumentRecord,
  NcertMedium,
} from "../types";

export const OFFICIAL_NCERT_PORTAL_URL = "https://ncert.nic.in/textbook.php";
export const OFFICIAL_NCERT_EPUB_URL = "https://ncert.nic.in/ebooks.php";

/**
 * Official NCERT book series codes (public metadata only — copyrighted PDFs are never
 * redistributed by the app; students open ncert.nic.in directly or load their own local copy).
 */
const OFFICIAL_NCERT_BOOK_META: Record<
  string,
  { enBookCode?: string; hiBookCode?: string; enTitle: string; hiTitle?: string }
> = {
  "c10-math-standard": {
    enBookCode: "jemh1",
    hiBookCode: "jhmh1",
    enTitle: "Mathematics (Class X)",
    hiTitle: "गणित (कक्षा 10)",
  },
  "c10-math-basic": {
    enBookCode: "jemh1",
    hiBookCode: "jhmh1",
    enTitle: "Mathematics (Class X)",
    hiTitle: "गणित (कक्षा 10)",
  },
  "c10-science": {
    enBookCode: "jesc1",
    hiBookCode: "jhsc1",
    enTitle: "Science (Class X)",
    hiTitle: "विज्ञान (कक्षा 10)",
  },
  "c10-social-science": {
    enBookCode: "jess3",
    hiBookCode: "jhss3",
    enTitle: "India and the Contemporary World – II & Contemporary India – II",
    hiTitle: "भारत और समकालीन विश्व – II एवं समकालीन भारत – II",
  },
  "c10-english": {
    enBookCode: "jeff1",
    enTitle: "First Flight & Footprints Without Feet",
  },
  "c10-hindi-a": {
    hiBookCode: "jhks1",
    enTitle: "Kshitij Bhag 2 & Kritika Bhag 2",
    hiTitle: "क्षितिज भाग 2 एवं कृतिका भाग 2",
  },
  "c10-hindi-b": {
    hiBookCode: "jhsp1",
    enTitle: "Sparsh Bhag 2 & Sanchayan Bhag 2",
    hiTitle: "स्पर्श भाग 2 एवं संचयन भाग 2",
  },
  "c12-physics": {
    enBookCode: "leph1",
    hiBookCode: "lhph1",
    enTitle: "Physics Part I & II (Class XII)",
    hiTitle: "भौतिकी भाग 1 एवं 2 (कक्षा 12)",
  },
  "c12-chemistry": {
    enBookCode: "lech1",
    hiBookCode: "lhch1",
    enTitle: "Chemistry Part I & II (Class XII)",
    hiTitle: "रसायन विज्ञान भाग 1 एवं 2 (कक्षा 12)",
  },
  "c12-biology": {
    enBookCode: "lebo1",
    hiBookCode: "lhbo1",
    enTitle: "Biology (Class XII)",
    hiTitle: "जीव विज्ञान (कक्षा 12)",
  },
  "c12-math": {
    enBookCode: "lemh1",
    hiBookCode: "lhmh1",
    enTitle: "Mathematics Part I & II (Class XII)",
    hiTitle: "गणित भाग 1 एवं 2 (कक्षा 12)",
  },
  "c12-accountancy": {
    enBookCode: "leac1",
    hiBookCode: "lhac1",
    enTitle: "Accountancy Part I & II (Class XII)",
    hiTitle: "लेखाशास्त्र भाग 1 एवं 2 (कक्षा 12)",
  },
  "c12-business-studies": {
    enBookCode: "lebs1",
    hiBookCode: "lhbs1",
    enTitle: "Business Studies Part I & II (Class XII)",
    hiTitle: "व्यवसाय अध्ययन भाग 1 एवं 2 (कक्षा 12)",
  },
  "c12-economics": {
    enBookCode: "leec1",
    hiBookCode: "lhec1",
    enTitle: "Introductory Macroeconomics & Indian Economic Development",
    hiTitle: "समष्टि अर्थशास्त्र एक परिचय एवं भारतीय अर्थव्यवस्था का विकास",
  },
  "c12-history": {
    enBookCode: "lehs1",
    hiBookCode: "lhhs1",
    enTitle: "Themes in Indian History I–III",
    hiTitle: "भारतीय इतिहास के कुछ विषय I–III",
  },
  "c12-geography": {
    enBookCode: "legy1",
    hiBookCode: "lhgy1",
    enTitle: "Fundamentals of Human Geography & India: People and Economy",
    hiTitle: "मानव भूगोल के मूल सिद्धांत",
  },
  "c12-political-science": {
    enBookCode: "leps1",
    hiBookCode: "lhps1",
    enTitle: "Contemporary World Politics & Politics in India Since Independence",
    hiTitle: "समकालीन विश्व राजनीति",
  },
};

export function getNcertClasses(): ExamClassLevel[] {
  return ["Class 10", "Class 12"];
}

export function getNcertSubjects(classLevel: ExamClassLevel): ExamSubjectCatalogItem[] {
  return getSubjectsForExamClass(classLevel);
}

export function isOfficialHindiNcertAvailable(subjectId: string): {
  available: boolean;
  reason?: string;
} {
  const subj = getExamSubjectById(subjectId);
  if (!subj) {
    return { available: false, reason: "Subject not found in CBSE 2026–27 catalog." };
  }
  if (!subj.supportedMediums.includes("Hindi")) {
    return {
      available: false,
      reason: `Official NCERT Hindi medium edition is not offered for ${subj.name} (Code ${subj.code}). Showing availability notice instead of a fabricated translation.`,
    };
  }
  return { available: true };
}

export function buildOfficialNcertBookUrl(subjectId: string, medium: NcertMedium, chapterNumber: number): string {
  const meta = OFFICIAL_NCERT_BOOK_META[subjectId];
  const bookCode = medium === "Hindi" ? meta?.hiBookCode : meta?.enBookCode;
  if (!bookCode) return OFFICIAL_NCERT_PORTAL_URL;
  return `${OFFICIAL_NCERT_PORTAL_URL}?${bookCode}=0-${chapterNumber}`;
}

export function buildNcertDocumentRecord(params: {
  subject: ExamSubjectCatalogItem;
  chapter: ExamChapterDefinition;
  medium: NcertMedium;
  session?: AcademicSessionId;
  hasRichContent: boolean;
  pageCount: number;
}): NcertDocumentRecord {
  const { subject, chapter, medium, hasRichContent, pageCount } = params;
  const session: AcademicSessionId = params.session ?? SYLLABUS_VERSION_2027;
  const hindiCheck = isOfficialHindiNcertAvailable(subject.id);
  const unavailableHindi = medium === "Hindi" && !hindiCheck.available;

  const meta = OFFICIAL_NCERT_BOOK_META[subject.id];
  const bookCode = medium === "Hindi" ? meta?.hiBookCode : meta?.enBookCode;

  return {
    documentId: `ncert-${session}-${subject.id}-${chapter.id}-${medium.toLowerCase()}`,
    classLevel: subject.classLevel,
    subjectId: subject.id,
    subjectName: subject.name,
    chapterNumber: chapter.number,
    chapterId: chapter.id,
    chapterName: chapter.nameEn,
    chapterNameHi: chapter.nameHi,
    medium,
    academicSession: session,
    sourceOrganization: "NCERT (National Council of Educational Research and Training)",
    officialSourceUrl: buildOfficialNcertBookUrl(subject.id, medium, chapter.number),
    bookCode,
    documentType: hasRichContent ? "open_syllabus_structured" : "ncert_chapter_reference",
    permissionStatus: unavailableHindi
      ? "unavailable"
      : hasRichContent
        ? "licensed_open_syllabus"
        : "official_external_link",
    licenseNote: unavailableHindi
      ? hindiCheck.reason || "Official Hindi NCERT edition unavailable."
      : "Copyrighted NCERT PDFs are linked directly to ncert.nic.in; interactive reader displays structured 2026–27 open-syllabus study concepts or student-uploaded authorised PDFs.",
    pageCount,
    processingStatus: unavailableHindi
      ? "unavailable"
      : hasRichContent
        ? "indexed"
        : "metadata_only",
    textExtractionStatus: unavailableHindi
      ? "not_applicable"
      : hasRichContent
        ? "completed"
        : "pending",
    ocrStatus: "not_needed",
    verificationStatus: unavailableHindi
      ? "unavailable"
      : hasRichContent
        ? "verified"
        : "syllabus_aligned",
    hindiAvailabilityNote: unavailableHindi ? hindiCheck.reason : undefined,
    lastUpdated: "2026-12-03T00:00:00.000Z",
  };
}

export function getNcertChaptersForSelection(params: {
  classLevel: ExamClassLevel;
  subjectId: string;
  medium: NcertMedium;
  session?: AcademicSessionId;
}): {
  subject: ExamSubjectCatalogItem | undefined;
  chapters: Array<{
    chapter: ExamChapterDefinition;
    hindiAvailable: boolean;
    officialUrl: string;
    pyqCount: number;
  }>;
  hindiNotice?: string;
} {
  const subject = getExamSubjectById(params.subjectId);
  if (!subject || subject.classLevel !== params.classLevel) {
    return { subject: undefined, chapters: [] };
  }

  const hindiCheck = isOfficialHindiNcertAvailable(subject.id);
  const activeChapters = getActive2027Chapters(subject.id);
  const cleanQs = getCleanQuestionsForSubject(params.classLevel, subject.id);

  const countByChapter = new Map<string, number>();
  for (const q of cleanQs) {
    countByChapter.set(q.chapterId, (countByChapter.get(q.chapterId) || 0) + 1);
  }

  return {
    subject,
    hindiNotice:
      params.medium === "Hindi" && !hindiCheck.available ? hindiCheck.reason : undefined,
    chapters: activeChapters.map((ch) => ({
      chapter: ch,
      hindiAvailable: hindiCheck.available,
      officialUrl: buildOfficialNcertBookUrl(subject.id, params.medium, ch.number),
      pyqCount: countByChapter.get(ch.id) || 0,
    })),
  };
}

/**
 * Returns hygiene-checked CBSE PYQ questions (excluding PUA-garbled legacy fonts and
 * front-page instruction blocks) so paragraph intelligence shows clean board questions.
 */
export function getCleanQuestionsForSubject(
  classLevel: ExamClassLevel,
  subjectId: string
): ExtractedPYQQuestion[] {
  return getAllQuestions().filter((q) => {
    if (q.classLevel !== classLevel || q.subjectId !== subjectId) return false;
    const hygiene = isNoisyOrGarbledPyqText(q.questionText);
    return !hygiene.noisy;
  });
}

export function getCleanQuestionsForChapter(
  classLevel: ExamClassLevel,
  subjectId: string,
  chapterId: string
): ExtractedPYQQuestion[] {
  return getCleanQuestionsForSubject(classLevel, subjectId)
    .filter((q) => q.chapterId === chapterId)
    .sort((a, b) => b.year - a.year);
}

export function getPyqHygieneAuditSummary(): {
  totalRaw: number;
  cleanCount: number;
  noisyOrGarbledCount: number;
  sampleFlagged: Array<{ id: string; subjectId: string; year: number; reason: string; excerpt: string }>;
  indexedDocumentsCount: number;
} {
  const all = getAllQuestions();
  const flagged: Array<{ id: string; subjectId: string; year: number; reason: string; excerpt: string }> = [];
  let cleanCount = 0;

  for (const q of all) {
    const check = isNoisyOrGarbledPyqText(q.questionText);
    if (check.noisy) {
      if (flagged.length < 25) {
        flagged.push({
          id: q.id,
          subjectId: q.subjectId,
          year: q.year,
          reason: check.reason || "Low text quality",
          excerpt: q.questionText.slice(0, 120),
        });
      }
    } else {
      cleanCount += 1;
    }
  }

  return {
    totalRaw: all.length,
    cleanCount,
    noisyOrGarbledCount: all.length - cleanCount,
    sampleFlagged: flagged,
    indexedDocumentsCount: getAllIndexedResources().length,
  };
}
