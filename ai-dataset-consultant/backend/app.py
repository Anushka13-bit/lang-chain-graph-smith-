"""FastAPI application — entry point for the AI Dataset Consultant backend.

Endpoints:
  POST /upload   — Upload a CSV file, get back file_id and column list
  POST /analyze  — Run the full LangGraph pipeline on an uploaded dataset
"""

import os
import uuid
import shutil
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Load environment variables (.env in the backend directory or parent)
load_dotenv()
# Also try loading from parent (root workspace) if keys not found
if not os.getenv("ANTHROPIC_API_KEY"):
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from graph.workflow import build_workflow
from utils.data_loader import load_csv, get_column_info

# ── App setup ───────────────────────────────────────────────────
app = FastAPI(
    title="AI Dataset Consultant",
    description="Upload a CSV and get ML recommendations powered by LangGraph + LangChain",
    version="1.0.0",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Temporary storage for uploaded files ────────────────────────
UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# In-memory registry of uploaded files
_file_registry: dict[str, dict] = {}


# ── Request / Response models ──────────────────────────────────
class AnalyzeRequest(BaseModel):
    file_id: str
    target_column: str


class UploadResponse(BaseModel):
    file_id: str
    filename: str
    columns: list[dict]
    row_count: int


class AnalyzeResponse(BaseModel):
    dataset_summary: dict
    quality_report: dict
    model_recommendations: str
    feature_suggestions: str
    final_report: str


# ── Endpoints ───────────────────────────────────────────────────

@app.post("/upload", response_model=UploadResponse)
async def upload_csv(file: UploadFile = File(...)):
    """Upload a CSV file for analysis.

    Saves the file to a temporary directory and returns the file ID
    along with column information for target column selection.
    """
    # Validate file type
    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    # Validate file size (50 MB max)
    contents = await file.read()
    if len(contents) > 50 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 50 MB limit.")

    # Save file
    file_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{file_id}.csv"
    with open(file_path, "wb") as f:
        f.write(contents)

    # Load and inspect
    try:
        df = load_csv(str(file_path))
    except Exception as e:
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {str(e)}")

    columns = get_column_info(df)

    # Register the file
    _file_registry[file_id] = {
        "filename": file.filename,
        "file_path": str(file_path),
        "columns": columns,
    }

    return UploadResponse(
        file_id=file_id,
        filename=file.filename,
        columns=columns,
        row_count=len(df),
    )


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_dataset(request: AnalyzeRequest):
    """Run the full LangGraph analysis pipeline on an uploaded dataset.

    Executes: Profiler → Quality Checker → Model Recommendation
              → Feature Engineering → Report Generator
    """
    # Validate file exists
    file_info = _file_registry.get(request.file_id)
    if not file_info:
        raise HTTPException(status_code=404, detail="File not found. Please upload again.")

    file_path = file_info["file_path"]
    if not Path(file_path).exists():
        raise HTTPException(status_code=404, detail="File has been removed. Please upload again.")

    # Validate target column
    valid_columns = [c["name"] for c in file_info["columns"]]
    if request.target_column not in valid_columns:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid target column '{request.target_column}'. "
                   f"Available columns: {valid_columns}",
        )

    # Build and run the LangGraph workflow
    workflow = build_workflow()
    initial_state = {
        "file_path": file_path,
        "target_column": request.target_column,
        "dataset_summary": {},
        "quality_report": {},
        "model_recommendations": "",
        "feature_suggestions": "",
        "final_report": "",
    }

    try:
        result = workflow.invoke(initial_state)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Analysis pipeline failed: {str(e)}",
        )

    return AnalyzeResponse(
        dataset_summary=result["dataset_summary"],
        quality_report=result["quality_report"],
        model_recommendations=result["model_recommendations"],
        feature_suggestions=result["feature_suggestions"],
        final_report=result["final_report"],
    )


@app.get("/health")
async def health_check():
    """Simple health check endpoint."""
    return {"status": "healthy", "service": "AI Dataset Consultant"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
