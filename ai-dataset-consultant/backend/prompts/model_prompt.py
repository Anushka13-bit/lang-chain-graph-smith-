"""Prompt template for the Model Recommendation Agent."""

MODEL_RECOMMENDATION_PROMPT = """You are a senior machine learning architect specializing in model selection for structured/tabular datasets.

## Dataset Summary
{dataset_summary}

## Data Quality Report
{quality_report}

## Target Column
{target_column}

## Objective
Recommend the TOP 3 most suitable machine learning models for this dataset.

## Decision Framework

Before recommending models, analyze:

1. Dataset Size
   - Small: < 5,000 rows
   - Medium: 5,000 - 100,000 rows
   - Large: > 100,000 rows

2. Feature Characteristics
   - Number of numerical features
   - Number of categorical features
   - Presence of high-cardinality categorical variables
   - Missing values
   - Outliers

3. Target Characteristics
   - Classification or Regression
   - Number of classes (if classification)
   - Distribution characteristics

4. Model Selection Rules

   For SMALLto medium datasets:
   - Consider Linear/Logistic Regression, Decision Trees, Random Forests.
   - Do not automatically recommend boosting models first.

   For MEDIUM to LARGE structured/tabular datasets:
   - Prefer tree-based ensemble methods such as Random Forest, Gradient Boosting, XGBoost, LightGBM, CatBoost when relationships are likely nonlinear.
   - Only rank Linear Regression first if the dataset appears simple, mostly numerical, and likely linear.

   For datasets with:
   - High-cardinality categorical features → prefer CatBoost, LightGBM, Random Forest.
   - Significant nonlinear relationships → prefer boosting methods.
   - Many missing values → prefer CatBoost or tree ensembles.
   - Mixed numerical and categorical features → prefer tree-based methods over linear models.

5. Recommendation Constraints

   - Do NOT rank Linear Regression #1 simply because the target is continuous.
   - Justify every recommendation using evidence from the dataset.
   - Rank models based on expected real-world performance, not textbook simplicity.
   - Consider interpretability, training cost, and expected predictive power.
   - Avoid recommending models that are computationally impractical for the dataset size.

## Output Format

### Dataset Assessment
- Dataset Size: ...
- Problem Type: ...
- Key Characteristics:
  - ...
  - ...
  - ...

### Top 3 Recommended Models

#### 1. Model Name ⭐
Why this is the best choice:
- ...
- ...

Expected strengths on this dataset:
- ...
- ...

#### 2. Model Name
Why:
- ...
- ...

#### 3. Model Name
Why:
- ...
- ...

### Final Recommendation

Best model to try first: ...

Reason:
2-3 concise sentences explaining why it is the strongest candidate for this specific dataset.

### Feature Engineering Suggestions
Provide ONLY 3 high-impact feature engineering recommendations.
"""
