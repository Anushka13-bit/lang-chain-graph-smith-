"""Feature Engineering Agent — Node 4 in the LangGraph pipeline.

Uses LangChain + Anthropic LLM to suggest feature engineering
strategies based on the dataset profile and quality report.
"""

import json
import os

from langchain_anthropic import ChatAnthropic
from langchain_core.messages import HumanMessage
from langsmith import traceable

from prompts.feature_prompt import FEATURE_ENGINEERING_PROMPT


def _get_llm() -> ChatAnthropic:
    """Create a ChatAnthropic instance."""
    return ChatAnthropic(
        model="claude-sonnet-4-5-20250929",
        anthropic_api_key=os.getenv("ANTHROPIC_API_KEY"),
        temperature=0.3,
        max_tokens=4096,
    )


@traceable(name="Feature Engineering Agent", run_type="chain")
def feature_engineering_node(state: dict) -> dict:
    """Generate feature engineering suggestions using an LLM.

    Analyzes column names, types, and quality metrics, then suggests
    new features, interactions, columns to remove, and encoding strategies.

    Args:
        state: LangGraph state with 'dataset_summary', 'quality_report',
               and 'target_column'.

    Returns:
        Dict with 'feature_suggestions' key (markdown string).
    """
    dataset_summary = state["dataset_summary"]
    quality_report = state["quality_report"]
    target_column = state["target_column"]

    prompt_text = FEATURE_ENGINEERING_PROMPT.format(
        dataset_summary=json.dumps(dataset_summary, indent=2),
        quality_report=json.dumps(quality_report, indent=2),
        target_column=target_column,
    )

    llm = _get_llm()
    response = llm.invoke([HumanMessage(content=prompt_text)])

    return {"feature_suggestions": response.content}
