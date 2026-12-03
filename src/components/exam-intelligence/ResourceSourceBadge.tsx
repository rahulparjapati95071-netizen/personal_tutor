"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Globe, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SourceVerificationStatus } from "@/lib/exam-intelligence/types";

interface ResourceSourceBadgeProps {
  status: SourceVerificationStatus;
  className?: string;
}

export function ResourceSourceBadge({ status, className }: ResourceSourceBadgeProps) {
  switch (status) {
    case "official_cbse_verified":
      return (
        <Badge variant="success" className={className}>
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Official CBSE Verified</span>
        </Badge>
      );
    case "official_cbse_incomplete":
      return (
        <Badge variant="warning" className={className}>
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Official CBSE (Incomplete Parse)</span>
        </Badge>
      );
    case "third_party_reference":
      return (
        <Badge variant="default" className={className}>
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Third-Party Reference</span>
        </Badge>
      );
    case "ai_generated":
    default:
      return (
        <Badge variant="primary" className={className}>
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>AI-Generated Practice</span>
        </Badge>
      );
  }
}
