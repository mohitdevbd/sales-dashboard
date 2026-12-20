import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { DashboardData, AppState } from './types.ts';
import { parseShareUrl, clearShareUrl } from './utils/share.ts';

const App: React.FC = () => {
  const [view, setView] = useState<AppState>(AppState.UPLOAD);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isSharedView, setIsSharedView] = useState(false);

  useEffect(() => {
    // Check for shared data in URL on mount
    const sharedData = parseShareUrl();
    if (sharedData) {
      setDashboardData(sharedData);
      setView(AppState.DASHBOARD);
      setIsSharedView(true);
    }
  }, []);

  const handleDataProcessed = (data: DashboardData) => {
    setDashboardData(data);
    setView(AppState.DASHBOARD);
    setIsSharedView(false);
  };

  const handleBack = () => {
    setDashboardData(null);
    setView(AppState.UPLOAD);
    if (isSharedView) {
      clearShareUrl();
      setIsSharedView(false);
    }
  };

  return (
    <>
      {view === AppState.UPLOAD && (
        <FileUpload onDataProcessed={handleDataProcessed} />
      )}
      {view === AppState.DASHBOARD && dashboardData && (
        <Dashboard data={dashboardData} onBack={handleBack} isSharedView={isSharedView} />
      )}
    </>
  );
};

export default App;