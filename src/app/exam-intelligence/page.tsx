"use client";

import React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ExamIntelligenceDashboard } from "@/components/exam-intelligence/ExamIntelligenceDashboard";

export default function ExamIntelligencePage() {
  return (
    <AppShell title="CBSE Exam Intelligence">
      <ExamIntelligenceDashboard />
    </AppShell>
  );
}
