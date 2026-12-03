import mlModelsReportJson from "@/data/exam-intelligence/ml-models-report.json";
import type { MlModelsEvaluationReport } from "../types";

export function getMlModelsEvaluationReport(): MlModelsEvaluationReport {
  return mlModelsReportJson as MlModelsEvaluationReport;
}
