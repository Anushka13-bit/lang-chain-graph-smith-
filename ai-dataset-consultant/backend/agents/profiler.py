"""Dataset Profiler Agent — Node 1 in the LangGraph pipeline.

Reads the uploaded CSV and computes basic dataset statistics
without using any LLM calls.
"""

import pandas as pd
from langsmith import traceable

from utils.data_loader import load_csv, get_column_info


@traceable(name="Dataset Profiler", run_type="chain")
def profiler_node(state: dict) -> dict:
    """Profile the uploaded dataset and return a summary.

    Reads the CSV file, computes row/column counts, identifies
    numerical vs categorical columns, and produces a dtype summary.

    Args:
        state: LangGraph state containing 'file_path'.

    Returns:
        Dict with 'dataset_summary' key to merge into state.
    """
    print("--- [Agent 1/5] Profiling Dataset ---")
    file_path = state["file_path"]
    df = load_csv(file_path)

    # Column classification
    column_info = get_column_info(df)
    numerical_cols = [c["name"] for c in column_info if c["category"] == "numerical"]
    categorical_cols = [c["name"] for c in column_info if c["category"] == "categorical"]

    # Dtype summary
    dtype_summary = {}
    for c in column_info:
        dtype_summary[c["name"]] = c["dtype"]

    # Basic descriptive stats for numerical columns
    numerical_stats = {}
    for col in numerical_cols:
        stats = df[col].describe()
        numerical_stats[col] = {
            "mean": round(float(stats.get("mean", 0)), 4),
            "std": round(float(stats.get("std", 0)), 4),
            "min": round(float(stats.get("min", 0)), 4),
            "25%": round(float(stats.get("25%", 0)), 4),
            "50%": round(float(stats.get("50%", 0)), 4),
            "75%": round(float(stats.get("75%", 0)), 4),
            "max": round(float(stats.get("max", 0)), 4),
        }

    # Sample data (first 5 rows)
    sample_data = df.head(5).to_dict(orient="records")

    dataset_summary = {
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "column_names": list(df.columns),
        "numerical_columns": numerical_cols,
        "categorical_columns": categorical_cols,
        "dtype_summary": dtype_summary,
        "numerical_stats": numerical_stats,
        "sample_data": sample_data,
        "memory_usage_mb": round(df.memory_usage(deep=True).sum() / 1024 / 1024, 2),
    }

    return {"dataset_summary": dataset_summary}
