"""Utility functions for loading and inspecting CSV data."""

import pandas as pd


def load_csv(file_path: str) -> pd.DataFrame:
    """Load a CSV file into a pandas DataFrame.

    Args:
        file_path: Absolute path to the CSV file.

    Returns:
        A pandas DataFrame containing the CSV data.

    Raises:
        FileNotFoundError: If the file does not exist.
        pd.errors.EmptyDataError: If the CSV file is empty.
    """
    df = pd.read_csv(file_path)
    return df


def get_column_info(df: pd.DataFrame) -> list[dict]:
    """Extract column names and their inferred types.

    Args:
        df: The pandas DataFrame to inspect.

    Returns:
        A list of dicts with keys 'name', 'dtype', and 'category'
        (either 'numerical' or 'categorical').
    """
    columns = []
    for col in df.columns:
        dtype = str(df[col].dtype)
        if pd.api.types.is_numeric_dtype(df[col]):
            category = "numerical"
        else:
            category = "categorical"
        columns.append({
            "name": col,
            "dtype": dtype,
            "category": category,
        })
    return columns
