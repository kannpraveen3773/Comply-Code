import React, { useState } from 'react';
import { ComplianceRun, ComplianceResult } from '../types';
import { ScoreCard } from '../components/ScoreCard';
import { ComplianceCard } from '../components/ComplianceCard';
import { Search, Filter, AlertCircle } from 'lucide-react';

interface ResultsProps {
  activeRun: ComplianceRun | null;
  onNavigate: (page: string) => void;
  setSelectedResult: (res: ComplianceResult) => void;
}

export const Results: React.FC<ResultsProps> = ({ activeRun, onNavigate, setSelectedResult }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  if (!activeRun) {
    return (
      <div className="glass-container" style={{ padding: '60px 40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
        <AlertCircle size={48} color="#fbbf24" />
        <div>
          <h3>No Analysis Results Selected</h3>
          <p style={{ marginTop: '8px' }}>Please trigger a compliance scan first or navigate to Scan History to load a prior run.</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('analysis')}>
          Go to Scan Page
        </button>
      </div>
    );
  }

  const results: ComplianceResult[] = Array.isArray(activeRun.results) ? activeRun.results : [];

  // Helper to normalize status strings across frontend and backend formats
  const normalizeStatus = (status?: string): string => {
    if (!status) return 'Not-Applicable';
    const s = status.toUpperCase().replace(/[\s-_]/g, '');
    if (s.includes('NON') || s === 'NONCOMPLIANT') return 'Non-Compliant';
    if (s.includes('PARTIAL') || s === 'PARTIALLYCOMPLIANT') return 'Partially-Compliant';
    if (s.includes('FULL') || s === 'COMPLIANT') return 'Compliant';
    return 'Not-Applicable';
  };

  // Count stats with normalized status matching
  const compliantCount = results.filter(r => normalizeStatus(r?.status) === 'Compliant').length;
  const partialCount = results.filter(r => normalizeStatus(r?.status) === 'Partially-Compliant').length;
  const nonCount = results.filter(r => normalizeStatus(r?.status) === 'Non-Compliant').length;
  const naCount = results.filter(r => normalizeStatus(r?.status) === 'Not-Applicable').length;

  // Safe filter logic with null guards & optional chaining
  const filteredResults = results.filter((res) => {
    if (!res) return false;

    const reqId = (res.requirement?.req_id || (res as any).req_id || (res as any).requirement_id || '').toString().toLowerCase();
    const title = (res.requirement?.title || (res as any).title || '').toString().toLowerCase();
    const text = (res.requirement?.text || (res as any).description || (res as any).explanation || '').toString().toLowerCase();
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch = !query || reqId.includes(query) || title.includes(query) || text.includes(query);
    const itemStatus = normalizeStatus(res.status);
    const matchesStatus = statusFilter === 'All' || itemStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleCardClick = (res: ComplianceResult) => {
    setSelectedResult(res);
    onNavigate('req-details');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Audit Findings</h2>
          <p>Detailed analysis report for run #{activeRun.id || 'N/A'}.</p>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigate('history')}>
          View Scan History
        </button>
      </div>

      <div className="grid-dash">
        {/* Left column: Filters & Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Filters Panel */}
          <div className="glass-container" style={{ display: 'flex', gap: '16px', padding: '16px 24px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={18} color="#6b7280" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="form-control"
                placeholder="Search requirements (ID, title, keywords)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '40px' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Filter size={18} color="#9ca3af" />
              <select
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: '180px' }}
              >
                <option value="All">All Statuses</option>
                <option value="Compliant">Compliant</option>
                <option value="Partially-Compliant">Partially-Compliant</option>
                <option value="Non-Compliant">Non-Compliant</option>
                <option value="Not-Applicable">Not-Applicable</option>
              </select>
            </div>
          </div>

          {/* Cards Grid */}
          {filteredResults.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#6b7280', border: '1px dashed var(--border-muted)', borderRadius: '12px' }}>
              No requirements matched your active filters.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredResults.map((res, index) => (
                <ComplianceCard
                  key={res.id || index}
                  result={res}
                  onViewDetails={() => handleCardClick(res)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right column: Score & Stat Overview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <ScoreCard score={activeRun.overall_score ?? 0} />

          <div className="glass-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ marginBottom: '8px' }}>Audited Metrics</h4>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.9rem', color: '#34d399', fontWeight: 500 }}>Compliant</span>
              <strong style={{ color: '#ffffff' }}>{compliantCount}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(245, 158, 11, 0.05)', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.9rem', color: '#fbbf24', fontWeight: 500 }}>Partially Compliant</span>
              <strong style={{ color: '#ffffff' }}>{partialCount}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.9rem', color: '#f87171', fontWeight: 500 }}>Non-Compliant</span>
              <strong style={{ color: '#ffffff' }}>{nonCount}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(107, 114, 128, 0.05)', borderRadius: '6px' }}>
              <span style={{ fontSize: '0.9rem', color: '#9ca3af', fontWeight: 500 }}>Not Applicable</span>
              <strong style={{ color: '#ffffff' }}>{naCount}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};