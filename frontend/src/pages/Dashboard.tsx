import React, { useEffect, useState } from 'react';
import { Project, Requirement, RequirementDocument } from '../types';
import { api } from '../services/api';
import { useAnalysis } from '../hooks/useAnalysis';
import { Plus, FolderGit, FileText, CheckCircle2, History, AlertTriangle } from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: string) => void;
  setSelectedProjectId: (id: number) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, setSelectedProjectId }) => {
  const { loading, error, execute } = useAnalysis();
  const [projects, setProjects] = useState<Project[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [documents, setDocuments] = useState<RequirementDocument[]>([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      const projData = await execute(() => api.listProjects());
      if (projData) setProjects(projData);

      const reqData = await execute(() => api.listRequirements());
      if (reqData) setRequirements(reqData);

      const docData = await execute(() => api.listRequirementDocuments());
      if (docData) setDocuments(docData);
    };

    loadDashboardData();
  }, [execute]);

  const handleProjectClick = (projectId: number) => {
    setSelectedProjectId(projectId);
    onNavigate('analysis');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Dashboard</h2>
          <p>Overview of system projects and requirement compliance statistics.</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('upload')}>
          <Plus size={18} />
          Add New Resource
        </button>
      </div>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: '#f87171', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Summary Panel */}
      <div className="grid-3">
        <div className="glass-container" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '16px', background: 'rgba(59, 130, 246, 0.15)', borderRadius: '12px', color: '#3b82f6' }}>
            <FolderGit size={32} />
          </div>
          <div>
            <span style={{ fontSize: '2rem', fontWeight: 700, display: 'block', lineHeight: 1 }}>{projects.length}</span>
            <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Active Projects</span>
          </div>
        </div>

        <div className="glass-container" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '16px', background: 'rgba(139, 92, 246, 0.15)', borderRadius: '12px', color: '#8b5cf6' }}>
            <FileText size={32} />
          </div>
          <div>
            <span style={{ fontSize: '2rem', fontWeight: 700, display: 'block', lineHeight: 1 }}>{requirements.length}</span>
            <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Parsed Rules ({documents.length} Docs)</span>
          </div>
        </div>

        <div className="glass-container" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.15)', borderRadius: '12px', color: '#10b981' }}>
            <CheckCircle2 size={32} />
          </div>
          <div>
            <span style={{ fontSize: '2rem', fontWeight: 700, display: 'block', lineHeight: 1 }}>Ready</span>
            <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>System Status</span>
          </div>
        </div>
      </div>

      {/* Projects List Panel */}
      <div className="glass-container">
        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FolderGit size={22} color="#3b82f6" />
          Monitored Codebases
        </h3>
        
        {loading && projects.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>Loading workspace projects...</div>
        ) : projects.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280', border: '1px dashed var(--border-muted)', borderRadius: '8px' }}>
            No codebases uploaded yet. Upload a project file to begin compliance auditing.
          </div>
        ) : (
          <div className="grid-3">
            {projects.map((proj) => (
              <div 
                key={proj.id} 
                className="card-item"
                onClick={() => handleProjectClick(proj.id)}
                style={{ cursor: 'pointer' }}
              >
                <h4 style={{ color: '#ffffff', marginBottom: '8px', fontSize: '1.1rem' }}>{proj.name}</h4>
                <p style={{ fontSize: '0.85rem', marginBottom: '16px', minHeight: '40px', color: '#9ca3af' }}>
                  {proj.description || 'No description provided.'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#6b7280' }}>
                  <span>Version: <strong style={{ color: '#d1d5db' }}>{proj.version}</strong></span>
                  <span>Uploaded: {new Date(proj.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
