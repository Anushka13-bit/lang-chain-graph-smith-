/**
 * App — Root component with React Router.
 *
 * Routes:
 *   /           → UploadPage (upload CSV + select target)
 *   /analysis   → AnalysisPage (React Flow pipeline + run analysis)
 *   /report     → ReportPage (full markdown report)
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import AnalysisPage from './pages/AnalysisPage';
import ReportPage from './pages/ReportPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UploadPage />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        <Route path="/report" element={<ReportPage />} />
      </Routes>
    </BrowserRouter>
  );
}
