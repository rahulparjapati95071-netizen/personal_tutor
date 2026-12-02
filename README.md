# VIDYAAI — Personal AI Teacher Platform

A modern, bilingual (English, हिन्दी & Hinglish) AI Personal Teacher web application initially focused on CBSE Class 9 and Class 10 students.

## Current Status: Phase 1 (Foundation Complete)

- **Configurable Brand & Design System**: CSS token system (`src/styles/tokens.css`, `src/app/globals.css`) supporting Light & Dark modes, Deep Indigo (`#4F46E5`) primary accent, 8px spatial scale, `Inter` + `Noto Sans Devanagari` typography, and WCAG 2.2 AA focus states.
- **Bilingual / Trilingual Foundation**: Live switching between English (`en`), Hindi (`hi`), and Hinglish (`hinglish`) across navigation, hero preview, interactive demo, pricing, and FAQ.
- **Public & App Shell Routes**:
  - `/` — 10-section responsive landing page with interactive Class 10 Science & Maths walkthrough
  - `/login` & `/signup` — Accessible auth & onboarding entry pages (Supabase Auth integration planned in Phase 2)
  - `/dashboard` — Student Workspace shell with desktop sidebar and mobile bottom navigation
  - `/privacy`, `/terms`, `/contact`, `/sitemap.xml`, `/robots.txt`

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification Commands

```bash
npm run lint
npm test
npm run build
```

## Environment Variables

Copy `.env.example` to `.env.local` if you want to customize brand settings now or add Supabase / AI provider credentials in upcoming phases.
