# CBSE AI Study Coach — Architecture Audit & Persistent Development Checklist

**Repository:** `C:\Users\it\personal_tutor`
**Live Deployment:** https://cbse-ai-study-coach-cbqj.vercel.app/
**Last Updated:** 2026-12-03

---

## Phase 0 — Existing Repository Architecture Audit

### 1. Stack, Routing & Build Configuration
- **Framework:** Next.js `16.4.6` (App Router, `cacheComponents: true`, `partialPrefetching: true`), React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.3`.
- **Security Headers (`next.config.ts`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **Existing Routes (`src/app/`):**
  - Public: `/`, `/login`, `/signup`, `/onboarding`, `/privacy`, `/terms`, `/contact`.
  - Authenticated Workspace (`AppShell`): `/dashboard`, `/teacher`, `/subjects`, `/subjects/[subjectId]`, `/subjects/[subjectId]/[chapterId]`, `/practice`, `/tests`, `/planner`, `/progress`, `/saved`, `/billing`, `/settings`, `/exam-intelligence`.
  - Admin: `/admin`.
  - API Routes: `/api/teacher/chat`, `/api/quizzes/generate`, `/api/payments/razorpay/order`, `/api/payments/razorpay/verify`, `/api/admin/overview`, `/api/exam-intelligence/{pdf,explain,predict,evaluate,ingest}`.

### 2. Authentication, Database & Security
- **Auth (`src/components/providers/auth-provider.tsx`, `src/lib/firebase/client.ts`):** Firebase Auth (`onAuthStateChanged`) backed by `StudentProfile` in Cloud Firestore.
- **Database (`firestore.rules`, `src/lib/database/student-service.ts`):** Cloud Firestore `/users/{userId}` + student-isolated subcollections (`examBookmarks`, `examPracticeTests`, etc.) and admin-managed `/curriculum`, `/exam_intelligence_*`, `/system_settings`, `/admin_audit_logs`, `/support_tickets`.
- **Admin RBAC (`src/lib/firebase/admin.ts`):** Firebase Admin SDK configured in `.env.local`.
- **Rate Limiting (`src/lib/security/rate-limit.ts`):** In-memory sliding-window limiter used across API routes (note: serverless multi-instance production should later migrate rate limits & usage ledger to Firestore/Redis).

### 3. AI, Curriculum, Planner & Payments Inventory
- **AI Provider (`src/lib/ai/ai-provider.ts`):** Server-only `GeminiProvider` (`GEMINI_API_KEY`, `gemini-2.5-flash` default) with multimodal image support (`inline_data`).
- **Existing Curriculum (`src/content/curriculum.ts`, `src/types/student.ts`):** Core Class 9 & Class 10 5-subject model (`math`, `science`, `social-science`, `english`, `hindi`). Extended via `src/lib/exam-intelligence/curriculum-2027.ts` covering Class 10 (10 subjects) & Class 12 (19 subjects) for 2026–27.
- **Planner & Memory (`src/lib/planner/study-planner.ts`, `src/lib/ai/learning-memory.ts`):** 7-day planner with rest breaks; topic weakness confidence classification (`confirmed_weakness`, `possible_weakness`, `insufficient_data`).
- **Payments (`src/lib/payments/razorpay.ts`, `src/config/pricing.ts`):** Razorpay order creation & HMAC-SHA256 signature verification implemented; Test Mode credentials (`NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) configured in `.env.local`. Current plans (`free` ₹0, `basic` ₹199, `pro` ₹399, `premium` ₹699) need migration/extension in Phase 8 to target freemium tiers (`₹0`, `₹99/30d`, `₹299/90d`, `₹699/365d`) + Razorpay webhook & server-side usage ledger.

### 4. Key Gaps Identified for Phases 1–10
1. **Student Class & Readiness:** Core `StudentProfile` (`src/types/student.ts`) only accepts `"Class 9" | "Class 10"` (Class 12 support & evidence-based Exam Readiness Score needed on `/dashboard`).
2. **AI Board Examiner (Handwritten OCR):** `/api/teacher/chat` supports image attachments, but a dedicated `/answer-evaluator` / Board Examiner pipeline with rubric breakdown, missing marking points, calculation checks, and unclear handwriting recovery is not yet built.
3. **Personal Mistake Book & Spaced Revision:** `weaknesses` and `savedItems` exist, but dedicated Mistake Book error taxonomy (9 error categories) and adaptive Day 1/3/7/14/30 spaced-repetition scheduling are not yet implemented.
4. **Monetisation & Security Hardening:**
   - Current `/api/payments/razorpay/verify` does not yet persist `payments`/`subscriptions` server-side via Firebase Admin SDK or handle Razorpay webhooks.
   - `billing/page.tsx` activates subscription via client Firestore write after verify; Phase 8 must move entitlement activation server-side + verify Firebase ID tokens on API routes rather than trusting client-supplied `uid`/`usedToday`.
   - Plan tiers should transition cleanly to Free (₹0), Student Plus (₹99/30d), Board Exam Pass (₹299/90d), Annual Student Plan (₹699/365d).

---

## Persistent Implementation Checklist

- [x] **Phase 0 — Existing Project Audit & Baseline QA**
  - [x] Full codebase, route, auth, DB, AI, payment, and security audit
  - [x] Razorpay test mode credentials configured in `.env.local`
  - [x] Persistent checklist created (`DEVELOPMENT_CHECKLIST.md`)
- [x] **Phase 2 & 7 Slice — CBSE Exam Intelligence (PYQ Library, Interactive PDF Reader & 2027 Predictor)**
  - [x] Separate Class 10 & Class 12 2026–27 CBSE subject & chapter engine (`curriculum-2027.ts`)
  - [x] SSRF-safe official CBSE resource collector (`cbse.gov.in`, `cbseacademic.nic.in`) + `pdfplumber` extraction (`collect_and_ingest.py`)
  - [x] Interactive `pdfjs-dist` PDF reader with scaled clickable question bounding overlays, official marking schemes, and clearly labeled AI explanations (`/api/exam-intelligence/pdf`, `/api/exam-intelligence/explain`)
  - [x] Chapter Explorer with bilingual EN/HI search, marks/type/exam filters, and semantic repeat clustering
  - [x] Chronological no-leakage ML backtester (`train_and_backtest.py`, `predictor-engine.ts`) & `/api/exam-intelligence/predict`
  - [x] Practice Test Builder & student-isolated Firestore bookmarks/attempts (`/exam-intelligence`)
- [x] **Phase 1 — Product Foundation (Class 12 Onboarding, Profile & Exam Readiness Dashboard)**
  - [x] Extend `ClassOption` / `StudentPreferences` / onboarding for Class 10 & Class 12 + target session, optional exam date & daily study time
  - [x] Build evidence-based Exam Readiness Score (syllabus coverage, quiz/mock accuracy, evaluation history, revision completion, consistency) on `/dashboard`
  - [x] Surface today's plan, academic session, board countdown, strong/weak chapters, pending tasks, and remaining AI usage
- [x] **Phase 3 — AI Board Examiner (Handwritten Upload, OCR & Marking Rubric Evaluation)**
  - [x] Dedicated `/answer-evaluator` route & `/api/board-examiner/{evaluate,report}` using multimodal `GeminiProvider` + official CBSE marking schemes
  - [x] Structured evaluation report (extracted text, estimated marks, earned/missing points, conceptual/calculation/keyword errors, model answer, report-incorrect feedback, unclear handwriting retry)
- [x] **Phase 4 — Personal Mistake Book**
  - [x] `/mistake-book` route & Firestore subcollection `users/{uid}/mistakes` with all 9 error categories
  - [x] One-click save from AI Board Examiner and Mock Exam Simulator; manual add/edit/resolve & analytics
- [x] **Phase 5 — Smart Revision Engine & Adaptive Study Planner**
  - [x] `/revision` route implementing adaptive Day 1 → 3 → 7 → 14 → 30 spaced-repetition queue tied to Mistakes & Weak Topics
  - [x] Upgraded `/planner` (`study-planner.ts`) with `rebalanceStudyPlanForMissedTasks` integrating weak chapters
- [x] **Phase 6 — Board-Pattern Mock Exam Simulator**
  - [x] Upgraded `/tests` with `MockExamSimulator` (section navigation, question palette, mark-for-review, countdown timer, section/topic breakdown, Mistake Book saving)
- [x] **Phase 8 — Freemium Monetisation & Usage Control**
  - [x] Configurable ₹0 / ₹99 (30d) / ₹299 (90d) / ₹699 (365d) pricing (`cbseLaunchPlans`), expiry resolution & feature quotas
  - [x] Server-side Razorpay verify persistence, `/api/payments/razorpay/webhook` HMAC verification, `ai_request_logs` & Firestore security rules
- [x] **Phase 9 — Student Analytics & Admin Moderation/Cost Console**
  - [x] Enhanced `/admin` displaying Free vs Paid users, revenue (₹), failed payments, AI cost estimates, CBSE PYQ bank status, and reported AI evaluations queue
- [x] **Phase 10 — Final Security, Performance & Production Deployment QA**
  - [x] Unit & integration tests across all phases (`npm test`), TypeScript checks, ESLint, and production `next build` verification

---

## NCERT Chapter Intelligence & AI/ML Board Exam Predictor (Phases 0–10)

- [x] **Phase 0 — Existing App Audit**
  - [x] Audited existing Next.js 16.4.6 / Firebase / Gemini / `pdfjs-dist` / `curriculum-2027.ts` / `questions.json` architecture and PYQ text cleanliness (3,442 clean vs 269 PUA/cover noise)
- [x] **Phase 1 & 2 — NCERT Route, Curriculum & Authorised Document Registry**
  - [x] Added `/ncert-intelligence` navigation link (`BookOpen`) and Dashboard entry point
  - [x] Implemented `src/services/exam-intelligence/ingestion/ncert-document-registry.ts` with official `ncert.nic.in` links, Class 10/12 separation, and explicit Hindi availability notices
- [x] **Phase 3 — Interactive NCERT Textbook Reader**
  - [x] Built `NcertChapterReader` & `NcertLocalPdfReader` (PDF.js real text-layer coordinate extraction + structured open-syllabus reader with formulas, tables, diagrams, zoom, search, fullscreen & 10-category highlight filters)
- [x] **Phase 4 & 5 — PYQ Hygiene & Paragraph-to-Question Intelligence**
  - [x] Built `paragraph-pyq-mapper.ts`, `relationship-explainer.ts`, and `ParagraphIntelligencePanel` (marking scheme vs AI explanation distinction, Mistake Book, Save Question, AI Teacher & Report Mapping)
- [x] **Phase 6 & 7 — Modular ML/DL Engine & Prediction Dashboard**
  - [x] Created `src/services/exam-intelligence/` (`ingestion`, `extraction`, `preprocessing`, `embeddings`, `concept-mapping`, `feature-engineering`, `models`, `evaluation`, `prediction`, `explainability`, `monitoring`)
  - [x] Ran chronological no-leakage backtesting (`train_ncert_ml_models.py`) across Frequency Baseline, L2 Logistic Regression, Gradient Boosted Stumps, and PyTorch Neural MLP (`ml-models-report.json`)
  - [x] Built `/ncert-intelligence/predictor` with Recharts marks/format charts, topic priority ranking, and honestly labelled AI practice questions
- [x] **Phase 8 — Bilingual English–Hindi Cross-Lingual Intelligence**
  - [x] Added EN↔HI semantic concept bridge + multilingual embeddings discovering English PYQs from Hindi paragraphs (preserving original language)
- [x] **Phase 9 — APIs, Firestore Rules & Admin Governance**
  - [x] Added `/api/ncert/*`, `/api/pyq/questions/*`, `/api/intelligence/*`, and `/api/admin/ncert-intelligence` + `NcertAdminPanel` in `/admin` + extended `firestore.rules`
- [x] **Phase 10 — QA Verification**
  - [x] Vitest tests, TypeScript check, ESLint, and production `next build`
