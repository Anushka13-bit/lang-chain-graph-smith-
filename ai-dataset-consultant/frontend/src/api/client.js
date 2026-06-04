/**
 * API client for communicating with the FastAPI backend.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '',   // Uses Vite proxy — requests go to localhost:8000
  timeout: 900000, // 15 minutes — LLM calls (especially local ones) can be slow
});

/**
 * Upload a CSV file to the backend.
 * @param {File} file - The CSV file to upload.
 * @returns {Promise<Object>} - { file_id, filename, columns, row_count }
 */
export async function uploadCSV(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

/**
 * Run the full LangGraph analysis pipeline.
 * @param {string} fileId - The file_id from the upload response.
 * @param {string} targetColumn - The selected target column name.
 * @returns {Promise<Object>} - Full analysis results.
 */
export async function analyzeDataset(fileId, targetColumn) {
  const response = await api.post('/analyze', {
    file_id: fileId,
    target_column: targetColumn,
  });
  return response.data;
}

/**
 * Health check.
 * @returns {Promise<Object>}
 */
export async function healthCheck() {
  const response = await api.get('/health');
  return response.data;
}
