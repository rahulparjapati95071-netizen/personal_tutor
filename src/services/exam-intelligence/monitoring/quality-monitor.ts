import { getPyqHygieneAuditSummary } from "../ingestion/ncert-document-registry";
import { getMlModelsEvaluationReport } from "../evaluation/backtest-reader";

export function getDataQualityMonitoringSummary() {
  const hygiene = getPyqHygieneAuditSummary();
  const mlReport = getMlModelsEvaluationReport();

  return {
    hygiene,
    mlReport,
    activeModel:
      mlReport.models.find((m) => m.modelId === mlReport.activeProductionModelId) ||
      mlReport.models[0] ||
      null,
  };
}
