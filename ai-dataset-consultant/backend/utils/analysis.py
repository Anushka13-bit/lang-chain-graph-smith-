"""Statistical analysis utilities for data quality checks."""

import numpy as np
import pandas as pd


def detect_outliers(df: pd.DataFrame, numerical_columns: list[str]) -> dict:
    """Detect outliers using the IQR method for each numerical column.

    Args:
        df: The DataFrame to analyze.
        numerical_columns: List of numerical column names.

    Returns:
        A dict mapping column names to outlier info:
        {column: {count, percentage, lower_bound, upper_bound}}
    """
    outlier_report = {}
    for col in numerical_columns:
        series = df[col].dropna()
        if len(series) == 0:
            continue

        q1 = series.quantile(0.25)
        q3 = series.quantile(0.75)
        iqr = q3 - q1
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr

        outliers = series[(series < lower_bound) | (series > upper_bound)]
        outlier_report[col] = {
            "count": int(len(outliers)),
            "percentage": round(len(outliers) / len(series) * 100, 2),
            "lower_bound": round(float(lower_bound), 4),
            "upper_bound": round(float(upper_bound), 4),
        }
    return outlier_report


def get_distribution(series: pd.Series, max_categories: int = 20) -> dict:
    """Get the value distribution of a pandas Series.

    For categorical data (or numerical with few unique values), returns
    value counts. For continuous numerical data, returns histogram bins.

    Args:
        series: The pandas Series to analyze.
        max_categories: Max unique values before treating as continuous.

    Returns:
        A dict with distribution information.
    """
    series = series.dropna()
    n_unique = series.nunique()

    if n_unique <= max_categories:
        # Categorical-style distribution
        counts = series.value_counts().head(max_categories)
        return {
            "type": "categorical",
            "n_unique": int(n_unique),
            "value_counts": {str(k): int(v) for k, v in counts.items()},
        }
    else:
        # Continuous-style distribution (histogram)
        hist_counts, bin_edges = np.histogram(series, bins=10)
        return {
            "type": "continuous",
            "n_unique": int(n_unique),
            "histogram": {
                "counts": [int(c) for c in hist_counts],
                "bin_edges": [round(float(e), 4) for e in bin_edges],
            },
            "stats": {
                "mean": round(float(series.mean()), 4),
                "std": round(float(series.std()), 4),
                "min": round(float(series.min()), 4),
                "max": round(float(series.max()), 4),
                "median": round(float(series.median()), 4),
            },
        }
