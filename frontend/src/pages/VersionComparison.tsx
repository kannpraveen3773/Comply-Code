import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAnalysis } from '../hooks/useAnalysis';
import { Project, ComplianceRunSummary, VersionComparison as VersionComparisonType } from '../types';
import { FileSpreadsheet, Compare, Check, AlertCircle, Shield, ArrowRight } from 'lucide-react';

interface VersionComparisonProps {
  selectedProjectId: number | null;
  setSelectedProjectId: (id: number | null) => void;
}

export const VersionComparison: React.FC<VersionComparisonProps> = ({
  selectedProjectId,
  setSelectedProjectId
}) => {
  const { loading, error, setError, execute } = useAnalysis();
  const [projects, setProjects] = useState<Project[]>([]);
  const [runs, setRuns] = useState<ComplianceRunSummary[]>([]);
  
  // Selection states
  const [selectedRunIds, setSelectedRunIds] = useState<number[]>([]);
  const [comparisonResult, setComparisonResult] = useState<VersionComparisonType | null>(null);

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

  // Fetch runs list
  useEffect(() => {
    if (!selectedProjectId) return;
    const fetchRuns = async () => {
      setSelectedRunIds([]);
      setComparisonResult(null);
      const result = await api.listComplianceRuns(selectedProjectId);
      if (result) {
        // Filter out runs that are not completed
        const completedRuns = result.filter(r => r.status === 'Completed');
        setRuns(completedRuns);
      }
    };
    fetchRuns();
  }, [selectedProjectId]);

  const handleProjectSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = parseInt(e.target.value);
    setSelectedProjectId(id);
  };

  const handleCheckboxChange = (runId: number) => {
    setSelectedRunIds(prev => {
      if (prev.includes(runId)) {
        return prev.filter(id => id !== runId);
      } else {
        return [...prev, runId];
      }
    });
  };

  const compareRuns = async () => {
    if (selectedRunIds.length < 2) {
      setError('Please select at least 2 runs to compare.');
      return;
    }

    const result = await execute(() => api.compareVersions(selectedRunIds));
    if (result) {
      setComparisonResult(result);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Compliant': return <span style={{ color: '#34d399', fontWeight: 600 }}>✅ Compliant</span>;
      case 'Partially-Compliant': return <span style={{ color: '#fbbf24', fontWeight: 600 }}>⚠️ Partial</span>;
      case 'Non-Compliant': return <span style={{ color: '#f87171', fontWeight: 600 }}>❌ Non-Compliant</span>;
      case 'Not-Applicable': return <span style={{ color: '#9ca3af' }}>⚪ N/A</span>;
      default: return <span style={{ color: '#6b7280' }}>--</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Version Comparison</h2>
          <p>Compare compliance findings across multiple project runs side-by-side.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.9rem', color: '#9ca3af', whiteSpace: 'nowrap' }}>Codebase:</span>
          <select 
            className="form-control" 
            value={selectedProjectId || ''} 
            onChange={handleProjectSelect}
            style={{ width: '200px' }}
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

      <div className="grid-dash" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Left column: Run Selector */}
        <div className="glass-container" style={{ alignSelf: 'flex-start' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Select Runs</h3>
          <p style={{ fontSize: '0.85rem', marginBottom: '20px' }}>Select two or more completed analysis runs to perform delta verification.</p>
          
          {runs.length === 0 ? (
            <div style={{ color: '#6b7280', fontSize: '0.9rem', textAlign: 'center', padding: '20px 0' }}>
              No completed runs available.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              {runs.map(run => (
                <label 
                  key={run.id}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '12px', 
                    padding: '12px', 
                    background: 'rgba(31, 41, 55, 0.4)', 
                    borderRadius: '8px',
                    border: '1px solid rgba(75, 85, 99, 0.2)',
                    cursor: 'pointer'
                  }}
                >
                  <input 
                    type="checkbox"
                    checked={selectedRunIds.includes(run.id)}
                    onChange={() => handleCheckboxChange(run.id)}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.9rem' }}>Run #{run.id}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#9ca3af' }}>Score: {run.overall_score}% | {new Date(run.created_at).toLocaleDateString()}</span>
                  </div>
                </label>
              ))}
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={compareRuns}
            disabled={selectedRunIds.length < 2 || loading}
          >
            Compare Runs
          </button>
        </div>

        {/* Right column: Comparison Table */}
        <div className="glass-container">
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileSpreadsheet size={20} color="#8b5cf6" />
            Comparison Matrix
          </h3>

          {!comparisonResult ? (
            <div style={{ padding: '80px 40px', textAlign: 'center', color: '#6b7280', border: '1px dashed var(--border-muted)', borderRadius: '12px' }}>
              Select runs from the selector panel and click Compare to view delta analysis.
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Requirement</th>
                    {comparisonResult.runs.map(run => (
                      <th key={run.run_id}>
                        <span style={{ display: 'block', fontSize: '0.9rem' }}>Run #{run.run_id}</span>
                        <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: normal/500, color: '#9ca3af' }}>Score: {run.overall_score}%</span>
                        <span style={{ display: 'block', fontSize: '0.72rem', color: '#6b7280', fontWeight: 'normal' }}>Ver: {run.version}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparisonResult.requirements.map(req => (
                    <tr key={req.req_id}>
                      <td>
                        <strong style={{ display: 'block', color: '#ffffff', fontSize: '0.9rem' }}>{req.req_id}</strong>
                        <span style={{ color: '#9ca3af', fontSize: '0.82rem', display: 'block', maxWidth: '240px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {req.title}
                        </span>
                      </td>
                      {req.history.map((hist, idx) => (
                        <td key={idx}>
                          {getStatusBadge(hist.status)}
                          <span style={{ display: 'block', fontSize: '0.72rem', color: '#6b7280' }}>
                            Conf: {(hist.score * 100).toFixed(0)}%
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const normal = 'normal';
