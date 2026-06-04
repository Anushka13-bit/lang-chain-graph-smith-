"""LangGraph state definition for the AI Dataset Consultant pipeline."""

from typing import TypedDict


class GraphState(TypedDict):
    """State object shared across all LangGraph nodes.

    Each node reads from and writes to specific keys in this state.
    The state flows linearly: Profiler → Quality → Model → Feature → Report.
    """

    # Input fields (set before the graph runs)
    file_path: str
    target_column: str

    # Profiler output
    dataset_summary: dict

    # Quality Checker output
    quality_report: dict

    # Model Recommendation Agent output (markdown)
    model_recommendations: str

    # Feature Engineering Agent output (markdown)
    feature_suggestions: str

    # Report Generator output (markdown)
    final_report: str
