import { NextResponse } from "next/server";
import { getDataQualityMonitoringSummary } from "@/services/exam-intelligence";

export async function GET() {
  const summary = getDataQualityMonitoringSummary();
  return NextResponse.json(summary);
}
