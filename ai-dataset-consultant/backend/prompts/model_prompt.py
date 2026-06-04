"""Prompt template for the Model Recommendation Agent."""

MODEL_RECOMMENDATION_PROMPT = """You are an expert machine learning consultant. Based on the dataset analysis below, recommend the most suitable ML models for the given prediction task.

## Dataset Summary
{dataset_summary}

## Data Quality Report
{quality_report}

## Target Column
Name: {target_column}

## Instructions

1. Determine whether this is a **classification** or **regression** problem based on the target column type and distribution.
2. Recommend **3-5 ML models** that would be most suitable for this dataset.
3. For each recommended model, provide:
   - **Model Name**
   - **Why it's suitable** for this specific dataset
   - **Pros** (at least 2)
   - **Cons** (at least 2)
   - **Estimated complexity** (Low / Medium / High)
4. Rank models from most recommended to least.
5. Consider the dataset size, number of features, data quality issues, and feature types.

## Output Format

Write your response in clean Markdown with the following structure:

### Problem Type
[Classification / Regression] — brief justification

### Recommended Models

#### 1. [Model Name] ⭐ (Most Recommended)
**Why:** ...
**Pros:**
- ...
- ...
**Cons:**
- ...
- ...
**Complexity:** [Low/Medium/High]

(Repeat for each model)

### Summary Table
| Model | Type | Complexity | Best For |
|-------|------|-----------|----------|
| ...   | ...  | ...       | ...      |

### Additional Notes
Any other relevant considerations for model selection.
"""
