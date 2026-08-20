import React, { useState } from 'react';
import { api } from '../services/api';
import { Requirement } from '../types';
import { UploadCloud, FileArchive, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';

interface UploadProjectProps {
  onNavigate: (page: string) => void;
  setSelectedProjectId: (id: number) => void;
}

export const UploadProject: React.FC<UploadProjectProps> = ({ onNavigate, setSelectedProjectId }) => {
  // Project State
  const [projectName, setProjectName] = useState('');
  const [projectVersion, setProjectVersion] = useState('1.0.0');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectFile, setProjectFile] = useState<File | null>(null);

  // Loading & Error State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Requirement File State
  const [reqFile, setReqFile] = useState<File | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectName.trim()) {
      alert('Please enter a project name.');
      return;
    }

    if (!projectFile) {
      alert('Please select a project ZIP file to upload.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // 1. If a requirement document was also selected, upload it first
      if (reqFile) {
        await api.uploadRequirementDocument(reqFile);
      }

      // 2. Upload project ZIP to backend
      const newProject = await api.uploadProject(
        projectName,
        projectDesc,
        projectVersion,
        projectFile
      );

      // 3. Set the newly created project ID in context & navigate
      if (newProject && newProject.id) {
        setSelectedProjectId(newProject.id);
        onNavigate('analysis');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to upload project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <UploadCloud className="w-6 h-6 text-indigo-400" />
          Add New Resource
        </h1>
        <p className="text-slate-400 text-sm">
          Register a codebase project archive and requirement specification for compliance scanning.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleUpload} className="space-y-6 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-xl">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Project Name *
          </label>
          <input
            type="text"
            required
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="e.g. Wheat Diseases Identifier"
            className="w-full bg-slate-800/80 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Initial Version
            </label>
            <input
              type="text"
              value={projectVersion}
              onChange={(e) => setProjectVersion(e.target.value)}
              placeholder="1.0.0"
              className="w-full bg-slate-800/80 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Description
            </label>
            <input
              type="text"
              value={projectDesc}
              onChange={(e) => setProjectDesc(e.target.value)}
              placeholder="Brief description of the service"
              className="w-full bg-slate-800/80 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Project ZIP Upload */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Target Codebase (.ZIP) *
          </label>
          <label className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-800/30 hover:bg-slate-800/50 transition-all">
            <FileArchive className="w-8 h-8 text-indigo-400 mb-2" />
            <span className="text-sm font-medium text-slate-200">
              {projectFile ? projectFile.name : 'Upload Project ZIP Archive'}
            </span>
            <span className="text-xs text-slate-500 mt-1">
              {projectFile ? `${(projectFile.size / (1024 * 1024)).toFixed(2)} MB` : 'Click or drag & drop project .zip'}
            </span>
            <input
              type="file"
              accept=".zip"
              onChange={(e) => e.target.files && setProjectFile(e.target.files[0])}
              className="hidden"
            />
          </label>
        </div>

        {/* Requirement Document Upload */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Requirement Document (PDF / TXT - Optional)
          </label>
          <label className="border border-dashed border-slate-700 hover:border-indigo-500 rounded-xl p-4 flex items-center justify-between cursor-pointer bg-slate-800/20 hover:bg-slate-800/40 transition-all">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <div>
                <p className="text-xs font-medium text-slate-300">
                  {reqFile ? reqFile.name : 'Attach Software Requirements Specification'}
                </p>
                <p className="text-[11px] text-slate-500">Supports .pdf and .txt</p>
              </div>
            </div>
            <input
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => e.target.files && setReqFile(e.target.files[0])}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Uploading & Processing Archive...</span>
            </>
          ) : (
            <span>Upload & Proceed →</span>
          )}
        </button>
      </form>
    </div>
  );
};