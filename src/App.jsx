import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';
import HomePage from './pages/HomePage.jsx';

const LiveAnalysisPage = lazy(() => import('./pages/LiveAnalysisPage.jsx'));
const ImageAnalysisPage = lazy(() => import('./pages/ImageAnalysisPage.jsx'));

export default function App() {
  return (
    <AppLayout>
      <Suspense fallback={<div className="route-loading"><span className="status-led" /> Зареждане на страницата…</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/live" element={<LiveAnalysisPage />} />
          <Route path="/image" element={<ImageAnalysisPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppLayout>
  );
}
