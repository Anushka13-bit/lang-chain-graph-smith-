"""LangGraph workflow definition — the core pipeline orchestrator.

Defines a linear StateGraph:
  Profiler → Quality Checker → Model Recommendation → Feature Engineering → Report Generator
"""

from langgraph.graph import StateGraph, END

from graph.state import GraphState
from agents.profiler import profiler_node
from agents.quality_agent import quality_checker_node
from agents.model_agent import model_recommendation_node
from agents.feature_agent import feature_engineering_node
from agents.report_agent import report_generator_node


def build_workflow() -> StateGraph:
    """Build and compile the LangGraph workflow.

    Returns:
        A compiled LangGraph StateGraph ready to be invoked.
    """
    workflow = StateGraph(GraphState)

    # ── Add nodes ───────────────────────────────────────────────
    workflow.add_node("profiler", profiler_node)
    workflow.add_node("quality_checker", quality_checker_node)
    workflow.add_node("model_recommender", model_recommendation_node)
    workflow.add_node("feature_engineer", feature_engineering_node)
    workflow.add_node("report_generator", report_generator_node)

    # ── Define linear edges ─────────────────────────────────────
    workflow.set_entry_point("profiler")
    workflow.add_edge("profiler", "quality_checker")
    workflow.add_edge("quality_checker", "model_recommender")
    workflow.add_edge("model_recommender", "feature_engineer")
    workflow.add_edge("feature_engineer", "report_generator")
    workflow.add_edge("report_generator", END)

    # ── Compile ─────────────────────────────────────────────────
    app = workflow.compile()

    return app
