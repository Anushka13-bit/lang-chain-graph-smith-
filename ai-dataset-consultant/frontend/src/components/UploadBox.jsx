/**
 * UploadBox — Drag-and-drop CSV upload component with glassmorphism styling.
 */

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

const UPLOAD_ICON = (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 4L14 16H20V28H28V16H34L24 4Z" fill="url(#grad1)" />
    <path d="M8 36V40C8 42.2 9.8 44 12 44H36C38.2 44 40 42.2 40 40V36H8Z" fill="url(#grad1)" opacity="0.5" />
    <defs>
      <linearGradient id="grad1" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8b5cf6" />
        <stop offset="1" stopColor="#06b6d4" />
      </linearGradient>
    </defs>
  </svg>
);

const FILE_ICON = (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="4" width="24" height="32" rx="3" stroke="#10b981" strokeWidth="2" fill="rgba(16,185,129,0.1)" />
    <path d="M14 16H26M14 22H26M14 28H22" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export default function UploadBox({ onFileUpload, uploadedFile, isUploading }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onFileUpload(acceptedFiles[0]);
      }
    },
    [onFileUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
    disabled: isUploading,
  });

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      {...getRootProps()}
      className={`upload-zone ${isDragActive ? 'active' : ''} ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      id="upload-dropzone"
    >
      <input {...getInputProps()} id="csv-file-input" />

      {isUploading ? (
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-accent-purple border-t-transparent rounded-full animate-spin-slow" />
          <p className="text-text-secondary text-lg">Uploading and analyzing file structure...</p>
        </div>
      ) : uploadedFile ? (
        <div className="flex flex-col items-center gap-4 animate-fade-in-up">
          {FILE_ICON}
          <div>
            <p className="text-text-primary font-semibold text-lg">{uploadedFile.filename}</p>
            <p className="text-text-muted text-sm mt-1">
              {uploadedFile.row_count.toLocaleString()} rows · {uploadedFile.columns.length} columns
            </p>
          </div>
          <p className="text-accent-emerald text-sm font-medium">✓ File uploaded successfully</p>
          <p className="text-text-muted text-xs">Drop a new file to replace</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          {UPLOAD_ICON}
          <div>
            <p className="text-text-primary text-lg font-medium">
              {isDragActive ? 'Drop your CSV here...' : 'Drag & drop your CSV file'}
            </p>
            <p className="text-text-muted text-sm mt-1">or click to browse · Max 50 MB</p>
          </div>
        </div>
      )}
    </div>
  );
}
