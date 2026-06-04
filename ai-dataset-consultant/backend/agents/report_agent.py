"""Report Generator Agent — Node 5 (final) in the LangGraph pipeline.

Uses LangChain + Anthropic LLM to combine all previous agent outputs
into a single, well-structured markdown report.
"""

import json
import os

from langchain_ollama import ChatOllama
from langchain_core.messages import HumanMessage
from langsmith import traceable


REPORT_PROMPT = """You are a senior data science consultant. Compile the following analysis outputs into a single, comprehensive, well-structured markdown report for a client.

## Dataset Summary
{dataset_summary}

## Data Quality Report
{quality_report}

## Model Recommendations
{model_recommendations}

## Feature Engineering Suggestions
{feature_suggestions}

## Target Column
{target_column}

## Instructions

Create a professional report with these sections:

1. **📊 Executive Summary** — 2-3 sentence overview of the dataset and key findings
2. **📋 Dataset Profile** — Format the dataset summary into a readable overview with key stats
3. **✅ Data Quality Assessment** — Summarize quality issues with severity ratings
4. **🤖 Model Recommendations** — Include the model recommendations (already formatted)
5. **🔧 Feature Engineering Plan** — Include the feature suggestions (already formatted)
6. **📈 Next Steps** — Prioritized action items for the data science team

Use clean markdown formatting with tables, bullet points, and headers.
Make it professional and actionable.
"""


def _get_llm() -> ChatOllama:
    """Create a ChatOllama instance."""
    return ChatOllama(
        model="mistral:latest",
        temperature=0.3,
    )


@traceable(name="Report Generator", run_type="chain")
def report_generator_node(state: dict) -> dict:
    """Generate a comprehensive markdown report combining all analyses.

    Takes outputs from all previous nodes and asks the LLM to produce
    a polished, client-ready report.

    Args:
        state: LangGraph state with all previous node outputs.

    Returns:
        Dict with 'final_report' key (markdown string).
    """
    print("--- [Agent 5/5] Generating Final Markdown Report (Ollama) ---")
    prompt_text = REPORT_PROMPT.format(
        dataset_summary=json.dumps(state["dataset_summary"], indent=2),
        quality_report=json.dumps(state["quality_report"], indent=2),
        model_recommendations=state["model_recommendations"],
        feature_suggestions=state["feature_suggestions"],
        target_column=state["target_column"],
    )

    llm = _get_llm()
    print("... waiting for Ollama ...")
    response = llm.invoke([HumanMessage(content=prompt_text)])
    print("--- Analysis Complete! ---")

    return {"final_report": response.content}
