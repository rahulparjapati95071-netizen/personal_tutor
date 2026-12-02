# VIDYAAI — Personal AI Teacher Platform

A complete, bilingual (**English**, **हिन्दी**, **Hinglish**) AI Personal Teacher web application built with Next.js App Router, TypeScript, Tailwind CSS, Firebase (Auth + Firestore), Google Gemini, and Razorpay (Sandbox/Test Mode), tailored for Indian CBSE Class 9 & 10 students.

## Implemented Architecture

- **Design System & Landing Page (Phase 1):**
  - Configurable brand & pricing tokens (`src/config/brand.ts`, `src/config/pricing.ts`), Light/Dark CSS variables (`src/styles/tokens.css`), `Inter` + `Noto Sans Devanagari`, 10-section landing page with interactive Class 10 preview.
- **Student Auth, Onboarding & Curriculum (Phase 2):**
  - Firebase Authentication (`/login`, `/signup`) with under-18 parental consent capture and `firestore.rules` student isolation.
  - 8-step Onboarding Wizard (`/onboarding`), Student Dashboard (`/dashboard`), Class 9 & 10 Subject/Chapter Workspaces (`/subjects`), and Account Settings (`/settings`).
- **AI Personal Teacher (Phase 3):**
  - Modular provider abstraction (`src/lib/ai/ai-provider.ts`) powered server-side by Google Gemini, 7 teaching modes (`src/lib/ai/teaching-engine.ts`), minimal curriculum context retrieval, plan/rate limits, copy/regenerate/save/flag actions (`/teacher`).
- **Learning System (Phase 4):**
  - Practice Engine (`/practice`), AI Test Center with pauseable timer & retake-missed (`/tests`), Learning Memory & Weakness Confidence (`src/lib/ai/learning-memory.ts`), Recharts Progress Analytics (`/progress`), and Saved Notes & Session History (`/saved`).
- **Study Planner, Vision & Voice (Phase 5):**
  - Realistic 7-day Study Planner with mandatory rest slots (`/planner`), validated image-based doubt upload (Gemini Vision), and browser Web Speech STT/TTS support (`src/lib/voice/speech.ts`).
- **Subscriptions & Admin Security (Phase 6 & 7):**
  - Razorpay Sandbox/Test checkout & server HMAC-SHA256 verification (`/billing`, `/api/payments/razorpay/*`) with explicit checkout consent and one-click cancellation.
  - Separated Admin Portal (`/admin`, `/api/admin/overview`) guarded by server-side Firebase Admin SDK RBAC (`src/lib/firebase/admin.ts`) and security response headers (`next.config.ts`).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verification Commands

```bash
npm test
npm run lint
npm run build
```

## Environment Variables

See `.env.example` for all keys. Put real values strictly in `.env.local` (never commit `.env.local`).
- Firebase Web Config (`NEXT_PUBLIC_FIREBASE_*`) for Auth & Firestore
- `GEMINI_API_KEY` for server-side AI Teacher & Quiz generation
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` for Razorpay checkout
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` for server-side Admin RBAC
