"use client";

import React, { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AiTeacherWorkspace } from "@/components/teacher/ai-teacher-workspace";

export default function TeacherPage() {
  return (
    <AppShell title="AI Personal Teacher">
      <Suspense fallback={<div className="min-h-[300px]" />}>
        <AiTeacherWorkspace />
      </Suspense>
    </AppShell>
  );
}
