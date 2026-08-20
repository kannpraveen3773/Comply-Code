import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAnalysis } from '../hooks/useAnalysis';
import { Project, ComplianceRunSummary, ComplianceRun } from '../types';
import { History as HistoryIcon, Download, ExternalLink, Calendar, ShieldCheck, AlertCircle } from 'lucide-react';

interface HistoryProps {
  selectedProjectId: number | null;
  setSelectedProjectId: (id: number | null) => void;
  onNavigate: (page: string) => void;
  setActiveRun: (run: ComplianceRun) => void;
}

export const History: React.FC<HistoryProps> = ({ 
  selectedProjectId, 
  setSelectedProjectId, 
  onNavigate,
  setActiveRun
}) => {
  const { loading, error, execute } = useAnalysis();
  const [projects, setProjects] = useState<Project[]>([]);
  const [runs, setRuns] = useState<ComplianceRunSummary[]>([]);

  // Fetch projects list
  useEffect(() => {
    const fetchProjects = async () => {
      const result = await api.listProjects();
      setProjects(result);
      if (!selectedProjectId && result.length > 0) {
        setSelectedProjectId(result[0].id);
      }
    };
    fetchProjects();
  }, [selectedProjectId, setSelectedProjectId]);

  // Fetch runs when selected project changes
  useEffect(() => {
    if (!selectedProjectId) return;
    const fetchRuns = async () => {
      const result = await execute(() => api.listComplianceRuns(selectedProjectId));
      if (result) setRuns(result);
    };
    fetchRuns();
  }, [selectedProjectId, execute]);

  const handleProjectSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = parseInt(e.target.value);
    setSelectedProjectId(id);
  };

  const loadRunResults = async (runId: number) => {
    const runDetails = await execute(() => api.getComplianceRun(runId));
    if (runDetails) {
      setActiveRun(runDetails);
      onNavigate('results');
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Scan History</h2>
          <p>Access historical compliance reports and metrics logs for your repositories.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.9rem', color: '#9ca3af', whiteSpace: 'nowrap' }}>Filter Codebase:</span>
          <select 
            className="form-control" 
            value={selectedProjectId || ''} 
            onChange={handleProjectSelect}
            style={{ width: '220px' }}
          >
            <option value="">Select Project...</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: '#f87171' }}>
          {error}
        </div>
      )}

      <div className="glass-container">
        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <HistoryIcon size={20} color="#3b82f6" />
          Audit Logs
        </h3>

        {loading && runs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>Loading history...</div>
        ) : runs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280', border: '1px dashed var(--border-muted)', borderRadius: '8px' }}>
            No compliance runs found for this project. Trigger a compliance scan to create records.
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Run ID</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Overall Score</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id}>
                    <td style={{ fontWeight: 600, color: '#3b82f6' }}>#{run.id}</td>
                    <td style={{ color: '#9ca3af' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} />
                        {new Date(run.created_at).toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span style={{ 
                        color: run.status === 'Completed' ? '#34d399' : run.status === 'Failed' ? '#f87171' : '#fbbf24',
                        fontWeight: 500,
                        fontSize: '0.9rem'
                      }}>
                        {run.status}
                      </span>
                    </td>
                    <td>
                      {run.status === 'Completed' ? (
                        <strong style={{ 
                          color: run.overall_score >= 80 ? '#34d399' : run.overall_score >= 50 ? '#fbbf24' : '#f87171',
                          fontSize: '1rem'
                        }}>
                          {run.overall_score}%
                        </strong>
                      ) : (
                        <span style={{ color: '#6b7280' }}>--</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        {run.status === 'Completed' && (
                          <>
                            <a 
                              href={api.getHtmlReportUrl(run.id)} 
                              target="_blank" 
                              rel="noreferrer"
                              className="btn btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.78rem', textDecoration: 'none' }}
                            >
                              <Download size={12} />
                              HTML
                            </a>
                            <a 
                              href={api.getMarkdownReportUrl(run.id)} 
                              target="_blank" 
                              rel="noreferrer"
                              className="btn btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.78rem', textDecoration: 'none' }}
                            >
                              <ExternalLink size={12} />
                              MD
                            </a>
                          </>
                        )}
                        <button 
                          className="btn btn-primary"
                          onClick={() => loadRunResults(run.id)}
                          style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                          disabled={run.status !== 'Completed'}
                        >
                          Load Results
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
