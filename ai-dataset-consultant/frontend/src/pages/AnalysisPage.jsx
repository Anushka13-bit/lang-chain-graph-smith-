/**
 * AnalysisPage — Step 2: Run analysis and visualize the LangGraph pipeline.
 * Shows the React Flow graph with live status updates while waiting for the API.
 */

import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import GraphView from '../components/GraphView';
import { analyzeDataset } from '../api/client';

// Simulated pipeline steps (for running state animation)
const PIPELINE_STEPS = [
  { name: 'Dataset Profiler', duration: 2000 },
  { name: 'Quality Checker', duration: 3000 },
  { name: 'Model Recommendation', duration: 8000 },
  { name: 'Feature Engineering', duration: 8000 },
  { name: 'Final Report', duration: 6000 },
];

export default function AnalysisPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { fileId, targetColumn, filename, columns, rowCount } = location.state || {};

  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef(null);
  const stepTimerRef = useRef(null);

  // Redirect if no file data
  useEffect(() => {
    if (!fileId) {
      navigate('/');
    }
  }, [fileId, navigate]);

  // Elapsed time counter
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  // Simulate step progression while waiting for the API
  useEffect(() => {
    if (isRunning && currentStep < PIPELINE_STEPS.length - 1) {
      stepTimerRef.current = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, PIPELINE_STEPS[currentStep].duration);
    }
    return () => clearTimeout(stepTimerRef.current);
  }, [isRunning, currentStep]);

  const handleRunAnalysis = async () => {
    setIsRunning(true);
    setCurrentStep(0);
    setElapsedTime(0);
    setError('');
    setAnalysisResult(null);

    try {
      const result = await analyzeDataset(fileId, targetColumn);
      setAnalysisResult(result);
      setCurrentStep(PIPELINE_STEPS.length);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setIsRunning(false);
      clearInterval(timerRef.current);
      clearTimeout(stepTimerRef.current);
    }
  };

  const handleViewReport = () => {
    navigate('/report', { state: { analysisResult, filename, targetColumn } });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!fileId) return null;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in-up">
          <div>
            <button
              onClick={() => navigate('/')}
              className="text-text-muted hover:text-accent-purple transition-colors text-sm mb-2 flex items-center gap-1"
            >
              ← Back to Upload
            </button>
            <h1 className="text-2xl font-bold text-text-primary">Analysis Pipeline</h1>
            <p className="text-text-secondary text-sm mt-1">
              <span className="text-accent-purple font-medium">{filename}</span>
              {' · '}
              {rowCount?.toLocaleString()} rows
              {' · Target: '}
              <span className="text-accent-cyan font-medium">{targetColumn}</span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            {isRunning && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-purple/10 border border-accent-purple/20">
                <div className="w-2 h-2 rounded-full bg-accent-purple animate-pulse" />
                <span className="text-sm text-accent-purple font-medium">
                  {formatTime(elapsedTime)}
                </span>
              </div>
            )}

            {!isRunning && !analysisResult && (
              <button
                onClick={handleRunAnalysis}
                className="btn-gradient px-8"
                id="run-analysis-btn"
              >
                <span className="flex items-center gap-2">
                  ▶ Run Analysis
                </span>
              </button>
            )}

            {analysisResult && (
              <button
                onClick={handleViewReport}
                className="btn-gradient px-8"
                id="view-report-btn"
              >
                <span className="flex items-center gap-2">
                  📄 View Full Report
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Graph Panel */}
          <div className="lg:col-span-2 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <GraphView
              analysisResult={analysisResult}
              isRunning={isRunning}
              currentStep={currentStep}
              error={error}
            />
          </div>

          {/* Status Panel */}
          <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {/* Dataset Info Card */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
                Dataset Info
              </h3>
              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-sm text-text-secondary">File</span>
                  <span className="text-sm text-text-primary font-medium truncate max-w-[180px]">{filename}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-text-secondary">Rows</span>
                  <span className="text-sm text-text-primary font-medium">{rowCount?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-text-secondary">Columns</span>
                  <span className="text-sm text-text-primary font-medium">{columns?.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-text-secondary">Target</span>
                  <span className="text-sm text-accent-cyan font-medium">{targetColumn}</span>
                </div>
              </div>
            </div>

            {/* Pipeline Steps */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
                Pipeline Steps
              </h3>
              <div className="space-y-2">
                {PIPELINE_STEPS.map((step, i) => {
                  let status = 'pending';
                  if (analysisResult) status = 'complete';
                  else if (isRunning && i < currentStep) status = 'complete';
                  else if (isRunning && i === currentStep) status = 'running';
                  else if (error && i === currentStep) status = 'error';

                  return (
                    <div
                      key={step.name}
                      className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-all duration-300
                        ${status === 'running' ? 'bg-accent-purple/5' : ''}
                        ${status === 'complete' ? 'bg-accent-emerald/5' : ''}
                      `}
                    >
                      <span className="text-base">
                        {status === 'complete' && '✅'}
                        {status === 'running' && '🔄'}
                        {status === 'pending' && '⏳'}
                        {status === 'error' && '❌'}
                      </span>
                      <span className={`text-sm ${
                        status === 'complete' ? 'text-accent-emerald' :
                        status === 'running' ? 'text-accent-purple font-medium' :
                        'text-text-muted'
                      }`}>
                        {step.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quality Score (if available) */}
            {analysisResult?.quality_report?.quality_score !== undefined && (
              <div className="glass-card p-5 animate-fade-in-up">
                <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
                  Data Quality
                </h3>
                <div className="flex items-center gap-4">
                  <div className={`text-4xl font-bold ${
                    analysisResult.quality_report.quality_score >= 80 ? 'text-accent-emerald' :
                    analysisResult.quality_report.quality_score >= 50 ? 'text-accent-amber' :
                    'text-accent-rose'
                  }`}>
                    {analysisResult.quality_report.quality_score}
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary">Quality Score</p>
                    <p className="text-xs text-text-muted">out of 100</p>
                  </div>
                </div>
              </div>
            )}

            {/* Error display */}
            {error && (
              <div className="glass-card p-5 border-accent-rose/30 animate-fade-in-up">
                <h3 className="text-sm font-semibold text-accent-rose mb-2">Error</h3>
                <p className="text-sm text-text-secondary">{error}</p>
                <button
                  onClick={handleRunAnalysis}
                  className="mt-3 text-sm text-accent-purple hover:text-accent-cyan transition-colors"
                >
                  ↻ Retry Analysis
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
