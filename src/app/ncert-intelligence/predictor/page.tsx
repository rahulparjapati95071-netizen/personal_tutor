"use client";

import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { NcertPredictorDashboard } from "@/components/ncert-intelligence/NcertPredictorDashboard";

export default function NcertPredictorPage() {
  return (
    <AppShell title="NCERT Board Exam Predictor">
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16 text-sm text-[var(--text-secondary)]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[var(--color-primary)]" />
            Loading predictor...
          </div>
        }
      >
        <NcertPredictorDashboard />
      </Suspense>
    </AppShell>
  );
}
