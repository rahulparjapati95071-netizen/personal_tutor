#!/usr/bin/env python3
"""
Chronological Backtesting & Statistical ML Validation for CBSE Exam Intelligence.
Reads src/data/exam-intelligence/questions.json, runs strict no-leakage chronological
holdout backtesting (train on years < Y, evaluate on year Y) across subjects,
compares Recency-Weighted L2 Logistic Regression vs Historical Frequency Baseline,
and writes src/data/exam-intelligence/backtest-report.json.
"""

from __future__ import annotations

import json
import math
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
QUESTIONS_PATH = ROOT / "src" / "data" / "exam-intelligence" / "questions.json"
OUT_PATH = ROOT / "src" / "data" / "exam-intelligence" / "backtest-report.json"


def sigmoid(z: float) -> float:
    z = max(-20.0, min(20.0, z))
    return 1.0 / (1.0 + math.exp(-z))


def extract_features(questions: list[dict[str, Any]], ref_year: int) -> list[dict[str, Any]]:
    by_concept: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for q in questions:
        by_concept[q["sharedConceptId"]].append(q)

    feats: list[dict[str, Any]] = []
    for cid, items in by_concept.items():
        board_yrs = sorted({q["year"] for q in items if q["examType"] == "Main Board"})
        sqp_yrs = sorted({q["year"] for q in items if q["examType"] == "Official SQP"})
        recency = sum(math.exp(-0.28 * max(0, ref_year - y)) for y in board_yrs)
        recency += 0.45 * sum(math.exp(-0.25 * max(0, ref_year - y)) for y in sqp_yrs)

        streak = 1 if board_yrs else 0
        for i in range(len(board_yrs) - 1, 0, -1):
            if board_yrs[i] - board_yrs[i - 1] == 1:
                streak += 1
            else:
                break

        unique_occ = len({(q["year"], q["examType"]) for q in items})
        feats.append(
            {
                "conceptId": cid,
                "topic": items[0]["topic"],
                "boardYears": board_yrs,
                "sqpCount": len(sqp_yrs),
                "recencyScore": recency,
                "streak": streak,
                "totalOcc": unique_occ,
            }
        )
    return feats


def fit_logreg(rows: list[tuple[list[float], int]], epochs: int = 120, lr: float = 0.08) -> list[float]:
    w = [0.0, 0.5, 0.7, 0.3, 0.4]
    if not rows:
        return w
    reg = 0.02
    n = float(len(rows))
    for _ in range(epochs):
        grad = [0.0] * 5
        for x, y in rows:
            p = sigmoid(w[0] + sum(w[j + 1] * x[j] for j in range(4)))
            err = p - y
            grad[0] += err
            for j in range(4):
                grad[j + 1] += err * x[j]
        w[0] -= lr * (grad[0] / n)
        for j in range(1, 5):
            w[j] -= lr * (grad[j] / n + reg * w[j])
    return w


def backtest_subject(subject_id: str, questions: list[dict[str, Any]]) -> dict[str, Any] | None:
    board_qs = [q for q in questions if q["examType"] == "Main Board"]
    board_years = sorted({q["year"] for q in board_qs})
    if len(board_years) < 2:
        return None

    folds: list[dict[str, Any]] = []
    for i in range(1, len(board_years)):
        test_yr = board_years[i]
        train_yrs = board_years[:i]
        # Strict no-leakage filter
        train_slice = [q for q in questions if q["year"] < test_yr]
        test_slice = [q for q in board_qs if q["year"] == test_yr]

        train_feats = extract_features(train_slice, test_yr)
        test_concepts = {q["sharedConceptId"] for q in test_slice}
        if not train_feats or not test_concepts:
            continue

        train_rows: list[tuple[list[float], int]] = []
        for k in range(1, len(train_yrs)):
            inner_y = train_yrs[k]
            inner_train = [q for q in train_slice if q["year"] < inner_y]
            inner_target = {
                q["sharedConceptId"]
                for q in train_slice
                if q["year"] == inner_y and q["examType"] == "Main Board"
            }
            for f in extract_features(inner_train, inner_y):
                xv = [
                    min(1.0, len(f["boardYears"]) / max(1, k)),
                    min(1.0, f["recencyScore"] / 2.5),
                    min(1.0, f["streak"] / 3.0),
                    min(1.0, f["sqpCount"] / 2.0),
                ]
                train_rows.append((xv, 1 if f["conceptId"] in inner_target else 0))

        w = fit_logreg(train_rows)
        scored = []
        for f in train_feats:
            xv = [
                min(1.0, len(f["boardYears"]) / max(1, len(train_yrs))),
                min(1.0, f["recencyScore"] / 2.5),
                min(1.0, f["streak"] / 3.0),
                min(1.0, f["sqpCount"] / 2.0),
            ]
            prob = sigmoid(w[0] + sum(w[j + 1] * xv[j] for j in range(4)))
            scored.append((f, prob))

        base_top5 = sorted(train_feats, key=lambda f: f["totalOcc"], reverse=True)[:5]
        model_top5 = [x[0] for x in sorted(scored, key=lambda x: x[1], reverse=True)[:5]]

        k_den = max(1, min(5, len(train_feats)))
        rec_den = max(1, len(test_concepts))
        base_hits = sum(1 for f in base_top5 if f["conceptId"] in test_concepts)
        model_hits = sum(1 for f in model_top5 if f["conceptId"] in test_concepts)

        base_p5 = base_hits / k_den
        model_p5 = model_hits / k_den
        model_r5 = model_hits / rec_den
        model_f1 = (2 * model_p5 * model_r5 / (model_p5 + model_r5)) if (model_p5 + model_r5) > 0 else 0.0

        brier = float(
            np.mean(
                [
                    (p - (1.0 if f["conceptId"] in test_concepts else 0.0)) ** 2
                    for f, p in scored
                ]
            )
        )
        cal_err = abs(
            sum(p for _, p in scored)
            - sum(1.0 if f["conceptId"] in test_concepts else 0.0 for f, _ in scored)
        ) / max(1, len(scored))

        folds.append(
            {
                "testYear": test_yr,
                "trainYears": train_yrs,
                "trainCount": len(train_slice),
                "testConceptCount": len(test_concepts),
                "baselinePrecisionAt5": round(base_p5, 3),
                "modelPrecisionAt5": round(model_p5, 3),
                "modelRecallAt5": round(model_r5, 3),
                "modelF1At5": round(model_f1, 3),
                "brierScore": round(brier, 3),
                "calibrationError": round(cal_err, 3),
            }
        )

    if not folds:
        return None

    return {
        "subjectId": subject_id,
        "datasetSize": len(questions),
        "boardYears": board_years,
        "folds": folds,
        "avgBaselinePrecisionAt5": round(float(np.mean([f["baselinePrecisionAt5"] for f in folds])), 3),
        "avgModelPrecisionAt5": round(float(np.mean([f["modelPrecisionAt5"] for f in folds])), 3),
        "avgModelRecallAt5": round(float(np.mean([f["modelRecallAt5"] for f in folds])), 3),
        "avgModelF1At5": round(float(np.mean([f["modelF1At5"] for f in folds])), 3),
        "avgBrierScore": round(float(np.mean([f["brierScore"] for f in folds])), 3),
        "avgCalibrationError": round(float(np.mean([f["calibrationError"] for f in folds])), 3),
    }


def main() -> None:
    questions = json.loads(QUESTIONS_PATH.read_text(encoding="utf-8"))
    by_subj: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for q in questions:
        by_subj[q["subjectId"]].append(q)

    subject_reports = []
    for sid, qs in sorted(by_subj.items()):
        rep = backtest_subject(sid, qs)
        if rep:
            subject_reports.append(rep)

    summary = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalQuestionsEvaluated": len(questions),
        "subjectsWithMultiYearBacktest": len(subject_reports),
        "subjects": subject_reports,
    }
    OUT_PATH.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"Backtested {len(subject_reports)} subject(s); saved {OUT_PATH}")
    for s in subject_reports:
        print(
            f"  {s['subjectId']:20s} | folds={len(s['folds'])} | "
            f"P@5 model={s['avgModelPrecisionAt5']:.3f} vs base={s['avgBaselinePrecisionAt5']:.3f} | "
            f"Brier={s['avgBrierScore']:.3f} | ECE={s['avgCalibrationError']:.3f}"
        )


if __name__ == "__main__":
    main()
