"use client";

import React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { NcertIntelligenceWorkspace } from "@/components/ncert-intelligence/NcertIntelligenceWorkspace";

export default function NcertIntelligencePage() {
  return (
    <AppShell title="NCERT Intelligence">
      <NcertIntelligenceWorkspace />
    </AppShell>
  );
}
