import { NextResponse } from "next/server";
import { getNcertClasses } from "@/services/exam-intelligence";

export async function GET() {
  return NextResponse.json({
    classes: getNcertClasses().map((c) => ({
      id: c === "Class 10" ? "10" : "12",
      label: c,
      defaultSession: "2026-27",
    })),
  });
}
