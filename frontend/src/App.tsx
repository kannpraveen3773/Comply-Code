import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { UploadProject } from './pages/UploadProject';
import { Analysis } from './pages/Analysis';
import { Results } from './pages/Results';
import { RequirementDetails } from './pages/RequirementDetails';
import { History } from './pages/History';
import { VersionComparison } from './pages/VersionComparison';
import { ComplianceRun, ComplianceResult } from './types';

export const App: React.FC = () => {
  // Navigation states
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  
  // Context states
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [activeRun, setActiveRun] = useState<ComplianceRun | null>(null);
  const [selectedResult, setSelectedResult] = useState<ComplianceResult | null>(null);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard 
            onNavigate={handleNavigate} 
            setSelectedProjectId={setSelectedProjectId} 
          />
        );
      case 'upload':
        return (
          <UploadProject 
            onNavigate={handleNavigate} 
            setSelectedProjectId={setSelectedProjectId} 
          />
        );
      case 'analysis':
        return (
          <Analysis 
            selectedProjectId={selectedProjectId}
            setSelectedProjectId={setSelectedProjectId}
            onNavigate={handleNavigate}
            setActiveRun={setActiveRun}
          />
        );
      case 'results':
        return (
          <Results 
            activeRun={activeRun}
            onNavigate={handleNavigate}
            setSelectedResult={setSelectedResult}
          />
        );
      case 'req-details':
        return (
          <RequirementDetails 
            result={selectedResult}
            onBack={() => handleNavigate('results')}
          />
        );
      case 'history':
        return (
          <History 
            selectedProjectId={selectedProjectId}
            setSelectedProjectId={setSelectedProjectId}
            onNavigate={handleNavigate}
            setActiveRun={setActiveRun}
          />
        );
      case 'versions':
        return (
          <VersionComparison 
            selectedProjectId={selectedProjectId}
            setSelectedProjectId={setSelectedProjectId}
          />
        );
      default:
        return <Dashboard onNavigate={handleNavigate} setSelectedProjectId={setSelectedProjectId} />;
    }
  };

  return (
    <div className="app-layout">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
};
export default App;
