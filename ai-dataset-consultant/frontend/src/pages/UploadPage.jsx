/**
 * UploadPage — Step 1: Upload CSV and select target column.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadBox from '../components/UploadBox';
import ColumnSelector from '../components/ColumnSelector';
import { uploadCSV } from '../api/client';

const LOGO_ICON = (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="18" cy="18" r="16" stroke="url(#logoGrad)" strokeWidth="2" fill="none" />
    <path d="M12 20L16 14L20 18L24 12" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="20" r="2" fill="#8b5cf6" />
    <circle cx="16" cy="14" r="2" fill="#7c3aed" />
    <circle cx="20" cy="18" r="2" fill="#06b6d4" />
    <circle cx="24" cy="12" r="2" fill="#06b6d4" />
    <defs>
      <linearGradient id="logoGrad" x1="2" y1="2" x2="34" y2="34">
        <stop stopColor="#8b5cf6" />
        <stop offset="1" stopColor="#06b6d4" />
      </linearGradient>
    </defs>
  </svg>
);

export default function UploadPage() {
  const navigate = useNavigate();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [selectedColumn, setSelectedColumn] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (file) => {
    setIsUploading(true);
    setError('');
    try {
      const result = await uploadCSV(file);
      setUploadedFile(result);
      setSelectedColumn('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload file. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartAnalysis = () => {
    if (!uploadedFile || !selectedColumn) return;
    navigate('/analysis', {
      state: {
        fileId: uploadedFile.file_id,
        targetColumn: selectedColumn,
        filename: uploadedFile.filename,
        columns: uploadedFile.columns,
        rowCount: uploadedFile.row_count,
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Hero */}
        <div className="text-center mb-10 animate-fade-in-up">
          <div className="flex items-center justify-center gap-3 mb-4">
            {LOGO_ICON}
            <h1 className="text-3xl font-bold bg-gradient-to-r from-accent-purple to-accent-cyan bg-clip-text text-transparent">
              AI Dataset Consultant
            </h1>
          </div>
          <p className="text-text-secondary text-lg max-w-lg mx-auto">
            Upload your CSV dataset and get intelligent ML recommendations powered by AI agents
          </p>
        </div>

        {/* Upload Card */}
        <div className="glass-card p-8 space-y-8" style={{ animationDelay: '0.1s' }}>
          {/* Step 1: Upload */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent-purple/15 text-accent-purple font-bold text-sm">
                1
              </span>
              <h2 className="text-lg font-semibold text-text-primary">Upload Dataset</h2>
            </div>
            <UploadBox
              onFileUpload={handleFileUpload}
              uploadedFile={uploadedFile}
              isUploading={isUploading}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-sm animate-fade-in-up">
              {error}
            </div>
          )}

          {/* Step 2: Select Target Column */}
          {uploadedFile && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent-cyan/15 text-accent-cyan font-bold text-sm">
                  2
                </span>
                <h2 className="text-lg font-semibold text-text-primary">Select Target Column</h2>
              </div>
              <ColumnSelector
                columns={uploadedFile.columns}
                selectedColumn={selectedColumn}
                onColumnSelect={setSelectedColumn}
              />
            </div>
          )}

          {/* Step 3: Start Analysis Button */}
          {uploadedFile && selectedColumn && (
            <div className="animate-fade-in-up pt-2">
              <button
                onClick={handleStartAnalysis}
                className="btn-gradient w-full py-4 text-lg"
                id="start-analysis-btn"
              >
                <span className="flex items-center justify-center gap-2">
                  🚀 Start Analysis
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-text-muted text-xs mt-8">
          Powered by LangGraph · LangChain · LangSmith · FastAPI
        </p>
      </div>
    </div>
  );
}
