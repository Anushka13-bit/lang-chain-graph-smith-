"""Data Quality Checker Agent — Node 2 in the LangGraph pipeline.

Checks for missing values, duplicates, outliers, and target
column distribution without using any LLM calls.
"""

import pandas as pd
from langsmith import traceable

from utils.data_loader import load_csv
from utils.analysis import detect_outliers, get_distribution


@traceable(name="Data Quality Checker", run_type="chain")
def quality_checker_node(state: dict) -> dict:
    """Check the quality of the uploaded dataset.

    Analyzes missing values, duplicate rows, outlier presence,
    and the target column's value distribution.

    Args:
        state: LangGraph state with 'file_path', 'target_column',
               and 'dataset_summary'.

    Returns:
        Dict with 'quality_report' key to merge into state.
    """
    print("--- [Agent 2/5] Checking Data Quality ---")
    file_path = state["file_path"]
    target_column = state["target_column"]
    dataset_summary = state["dataset_summary"]
    df = load_csv(file_path)

    # ── Missing values ──────────────────────────────────────────
    missing = df.isnull().sum()
    missing_report = {}
    for col in df.columns:
        count = int(missing[col])
        if count > 0:
            missing_report[col] = {
                "count": count,
                "percentage": round(count / len(df) * 100, 2),
            }

    total_missing = int(missing.sum())
    total_cells = int(df.shape[0] * df.shape[1])

    # ── Duplicate rows ──────────────────────────────────────────
    duplicate_count = int(df.duplicated().sum())

    # ── Outlier detection (numerical columns only) ──────────────
    numerical_cols = dataset_summary.get("numerical_columns", [])
    outlier_report = detect_outliers(df, numerical_cols)

    # ── Target column distribution ──────────────────────────────
    target_distribution = {}
    if target_column in df.columns:
        target_distribution = get_distribution(df[target_column])

    # ── Data quality score (heuristic 0–100) ────────────────────
    missing_penalty = min(30, (total_missing / max(total_cells, 1)) * 100 * 3)
    duplicate_penalty = min(20, (duplicate_count / max(len(df), 1)) * 100 * 2)
    outlier_cols_with_issues = sum(
        1 for v in outlier_report.values() if v["percentage"] > 5
    )
    outlier_penalty = min(20, outlier_cols_with_issues * 5)
    quality_score = max(0, round(100 - missing_penalty - duplicate_penalty - outlier_penalty))

    quality_report = {
        "missing_values": {
            "per_column": missing_report,
            "total_missing_cells": total_missing,
            "total_cells": total_cells,
            "overall_missing_percentage": round(
                total_missing / max(total_cells, 1) * 100, 2
            ),
        },
        "duplicate_rows": {
            "count": duplicate_count,
            "percentage": round(duplicate_count / max(len(df), 1) * 100, 2),
        },
        "outliers": outlier_report,
        "target_distribution": target_distribution,
        "quality_score": quality_score,
    }

    return {"quality_report": quality_report}
