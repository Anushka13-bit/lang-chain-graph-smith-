# 🧠 AI Dataset Consultant

A full-stack application that analyzes CSV datasets and provides intelligent ML recommendations using AI agents — **without training any models**.

Built with **FastAPI** + **LangGraph** + **LangChain** + **LangSmith** (backend) and **React** + **Tailwind CSS** + **React Flow** (frontend).

---

## ✨ Features

- 📁 **Upload CSV** — Drag-and-drop CSV upload with instant column analysis
- 🎯 **Select Target** — Choose the target column for prediction
- 🔬 **5-Stage AI Pipeline** — Automated analysis via LangGraph workflow:
  1. **Dataset Profiler** — Row/column counts, dtype summary, descriptive stats
  2. **Data Quality Checker** — Missing values, duplicates, outlier detection, target distribution
  3. **Model Recommendation Agent** — LLM-powered ML model suggestions with pros/cons
  4. **Feature Engineering Agent** — LLM-powered feature suggestions, interactions, removals
  5. **Report Generator** — Comprehensive markdown report combining all analyses
- 📊 **Visual Pipeline** — React Flow graph showing real-time pipeline progress
- 📄 **Downloadable Report** — Full markdown report with download option
- 🔍 **LangSmith Tracing** — Every pipeline node is traced for observability

---

## 🏗️ Architecture

```
┌─────────────┐     POST /upload      ┌──────────────────┐
│   React     │  ──────────────────▶  │   FastAPI        │
│   Frontend  │                        │   Backend        │
│             │     POST /analyze     │                  │
│  React Flow │  ──────────────────▶  │  LangGraph       │
│  Tailwind   │                        │  Pipeline        │
│             │  ◀──────────────────  │                  │
│             │     JSON Response     │  LangSmith       │
└─────────────┘                        │  Tracing         │
                                       └──────────────────┘
                                              │
                                    ┌─────────┴─────────┐
                                    │  Claude Sonnet    │
                                    │  (Anthropic LLM)  │
                                    └───────────────────┘
```

### LangGraph Workflow

```
START → Dataset Profiler → Quality Checker → Model Recommendation → Feature Engineering → Report Generator → END
```

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- Anthropic API key (Claude)
- LangSmith API key (optional, for tracing)

### 1. Backend Setup

```bash
cd ai-dataset-consultant/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment (edit .env with your API keys)
# ANTHROPIC_API_KEY=your-key
# LANGSMITH_API_KEY=your-key (optional)

# Run the server
python app.py
# Server starts at http://localhost:8000
```

### 2. Frontend Setup

```bash
cd ai-dataset-consultant/frontend

# Install dependencies
npm install

# Run dev server
npm run dev
# App opens at http://localhost:5173
```

### 3. Use the App

1. Open `http://localhost:5173`
2. Upload a CSV file
3. Select the target column
4. Click "Start Analysis"
5. Watch the pipeline execute with real-time status
6. View and download the comprehensive report

---

## 📡 API Endpoints

### `POST /upload`

Upload a CSV file for analysis.

**Request:** `multipart/form-data` with `file` field

**Response:**
```json
{
  "file_id": "uuid",
  "filename": "data.csv",
  "columns": [{"name": "col1", "dtype": "int64", "category": "numerical"}],
  "row_count": 1000
}
```

### `POST /analyze`

Run the full LangGraph analysis pipeline.

**Request:**
```json
{
  "file_id": "uuid",
  "target_column": "target"
}
```

**Response:**
```json
{
  "dataset_summary": {},
  "quality_report": {},
  "model_recommendations": "markdown string",
  "feature_suggestions": "markdown string",
  "final_report": "markdown string"
}
```

---

## 📁 Project Structure

```
ai-dataset-consultant/
├── backend/
│   ├── app.py                 # FastAPI entry point
│   ├── graph/
│   │   ├── state.py           # LangGraph TypedDict state
│   │   └── workflow.py        # StateGraph pipeline
│   ├── agents/
│   │   ├── profiler.py        # Dataset Profiler (pandas)
│   │   ├── quality_agent.py   # Quality Checker (pandas/numpy)
│   │   ├── model_agent.py     # Model Recommender (LLM)
│   │   ├── feature_agent.py   # Feature Engineer (LLM)
│   │   └── report_agent.py    # Report Generator (LLM)
│   ├── utils/
│   │   ├── data_loader.py     # CSV loading utilities
│   │   └── analysis.py        # Outlier detection, distributions
│   ├── prompts/
│   │   ├── model_prompt.py    # Model recommendation prompt
│   │   └── feature_prompt.py  # Feature engineering prompt
│   ├── .env                   # API keys
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Router setup
│   │   ├── pages/
│   │   │   ├── UploadPage.jsx
│   │   │   ├── AnalysisPage.jsx
│   │   │   └── ReportPage.jsx
│   │   ├── components/
│   │   │   ├── UploadBox.jsx
│   │   │   ├── ColumnSelector.jsx
│   │   │   ├── GraphView.jsx
│   │   │   ├── NodeCard.jsx
│   │   │   └── ReportView.jsx
│   │   └── api/
│   │       └── client.js
│   ├── index.html
│   └── package.json
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, Python 3.11+ |
| AI Orchestration | LangGraph |
| LLM Framework | LangChain |
| LLM Provider | Anthropic (Claude Sonnet) |
| Observability | LangSmith |
| Data Analysis | pandas, numpy, scipy |
| Frontend | React 19, Vite |
| Styling | Tailwind CSS v4 |
| Visualization | React Flow |

---

## 📝 License

MIT
