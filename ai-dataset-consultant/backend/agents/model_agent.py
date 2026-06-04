"""Model Recommendation Agent — Node 3 in the LangGraph pipeline.

Uses LangChain + Anthropic LLM to recommend suitable ML models
based on the dataset profile and quality report.
"""

import json
import os

from langchain_anthropic import ChatAnthropic
from langchain_core.messages import HumanMessage
from langsmith import traceable

from prompts.model_prompt import MODEL_RECOMMENDATION_PROMPT


def _get_llm() -> ChatAnthropic:
    """Create a ChatAnthropic instance."""
    return ChatAnthropic(
        model="claude-sonnet-4-5-20250929",
        anthropic_api_key=os.getenv("ANTHROPIC_API_KEY"),
        temperature=0.3,
        max_tokens=4096,
    )


@traceable(name="Model Recommendation Agent", run_type="chain")
def model_recommendation_node(state: dict) -> dict:
    """Generate ML model recommendations using an LLM.

    Takes the dataset summary and quality report from previous nodes,
    formats a detailed prompt, and asks the LLM to recommend suitable
    ML models with pros, cons, and reasoning.

    Args:
        state: LangGraph state with 'dataset_summary', 'quality_report',
               and 'target_column'.

    Returns:
        Dict with 'model_recommendations' key (markdown string).
    """
    dataset_summary = state["dataset_summary"]
    quality_report = state["quality_report"]
    target_column = state["target_column"]

    # Format the prompt with actual data
    prompt_text = MODEL_RECOMMENDATION_PROMPT.format(
        dataset_summary=json.dumps(dataset_summary, indent=2),
        quality_report=json.dumps(quality_report, indent=2),
        target_column=target_column,
    )

    llm = _get_llm()
    response = llm.invoke([HumanMessage(content=prompt_text)])

    return {"model_recommendations": response.content}
