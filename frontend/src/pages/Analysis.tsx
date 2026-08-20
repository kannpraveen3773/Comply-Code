import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAnalysis } from '../hooks/useAnalysis';
import { Project, ComplianceRun } from '../types';
import { Play, ShieldAlert, Sparkles, Loader2, FileCode, CheckCircle2 } from 'lucide-react';

interface AnalysisProps {
  selectedProjectId: number | null;
  setSelectedProjectId: (id: number | null) => void;
  onNavigate: (page: string) => void;
  setActiveRun: (run: ComplianceRun) => void;
}

export const Analysis: React.FC<AnalysisProps> = ({
  selectedProjectId,
  setSelectedProjectId,
  onNavigate,
  setActiveRun,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [fetchingProjects, setFetchingProjects] = useState<boolean>(true);
  const { loading, error, execute } = useAnalysis();

  useEffect(() => {
    const fetchProjectsList = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/projects/');
        if (response.ok) {
          const data = await response.json();
          setProjects(data);
          if (data.length > 0 && !selectedProjectId) {
            setSelectedProjectId(data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch projects list:', err);
      } finally {
        setFetchingProjects(false);
      }
    };

    fetchProjectsList();
  }, []);

  const handleLaunchScan = async () => {
    if (!selectedProjectId) {
      alert('Please select a project codebase from the dropdown.');
      return;
    }

    const result = await execute(selectedProjectId);
    if (result) {
      setActiveRun(result);
      onNavigate('results');
    }
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-400" />
          Compliance Scan
        </h1>
        <p className="text-slate-400 text-sm">
          Trigger static code reviews and LLM requirement verifications for your workspace.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-xl space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Select Target Codebase
          </label>
          <select
            value={selectedProjectId || ''}
            onChange={(e) => setSelectedProjectId(Number(e.target.value))}
            disabled={loading || fetchingProjects}
            className="w-full bg-slate-800/80 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          >
            {projects.length === 0 ? (
              <option value="">No projects available (Upload a project first)</option>
            ) : (
              projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name} ({proj.version || '1.0.0'})
                </option>
              ))
            )}
          </select>
        </div>

        {selectedProject && (
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <FileCode className="w-4 h-4 text-indigo-400" />
              Project Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-400">
              <div>
                <span className="text-slate-500">Version: </span>
                <span className="font-semibold text-slate-300">{selectedProject.version || '1.0.0'}</span>
              </div>
              <div>
                <span className="text-slate-500">Source Path: </span>
                <span className="font-mono text-slate-300 truncate">{selectedProject.path || 'In-Memory / Root'}</span>
              </div>
            </div>
            {selectedProject.description && (
              <p className="text-xs text-slate-400 pt-1 border-t border-slate-800/60">
                {selectedProject.description}
              </p>
            )}
          </div>
        )}

        <button
          onClick={handleLaunchScan}
          disabled={loading || !selectedProjectId}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing Codebase & Verifying Rules...</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>Launch Audit Scan</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};