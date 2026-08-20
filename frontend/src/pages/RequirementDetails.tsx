import React from 'react';
import { ComplianceResult } from '../types';
import { EvidenceViewer } from '../components/EvidenceViewer';
import { ArrowLeft, BookOpen, ShieldCheck } from 'lucide-react';

interface RequirementDetailsProps {
  result: ComplianceResult | null;
  onBack: () => void;
}

export const RequirementDetails: React.FC<RequirementDetailsProps> = ({ result, onBack }) => {
  if (!result) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        No requirement detail loaded.
      </div>
    );
  }

  const rawResult = result as any;
  const req = (result.requirement || {}) as any;

  // 1. Normalize Status
  const rawStatus = (result.status || rawResult.compliance_status || '').toUpperCase().replace(/[\s-_]/g, '');
  let displayStatus = result.status || 'Not-Applicable';
  let statusStyle = { color: '#9ca3af', background: 'rgba(107, 114, 128, 0.1)' };

  if (rawStatus.includes('NON') || rawStatus === 'NONCOMPLIANT') {
    displayStatus = 'Non-Compliant';
    statusStyle = { color: '#f87171', background: 'rgba(239, 68, 68, 0.1)' };
  } else if (rawStatus.includes('PARTIAL') || rawStatus === 'PARTIALLYCOMPLIANT') {
    displayStatus = 'Partially-Compliant';
    statusStyle = { color: '#fbbf24', background: 'rgba(245, 158, 11, 0.1)' };
  } else if (rawStatus.includes('FULL') || rawStatus === 'COMPLIANT') {
    displayStatus = 'Compliant';
    statusStyle = { color: '#34d399', background: 'rgba(16, 185, 129, 0.1)' };
  }

  // 2. Safe Field Resolution
  const reqId =
    req.req_id ||
    rawResult.req_id ||
    rawResult.requirement_id_str ||
    (rawResult.requirement_id ? `REQ-${rawResult.requirement_id}` : `REQ-${result.id || 'N/A'}`);

  const title =
    req.title ||
    req.text ||
    req.description ||
    rawResult.requirement_title ||
    rawResult.requirement_text ||
    rawResult.title ||
    'Requirement Information';

  const description =
    req.text ||
    req.description ||
    rawResult.requirement_text ||
    rawResult.description ||
    rawResult.rule_description ||
    'No detailed requirement specification provided.';

  const rationale =
    result.rationale ||
    rawResult.explanation ||
    rawResult.reason ||
    rawResult.details ||
    rawResult.analysis ||
    'No formal auditor rationale has been registered.';

  const evidenceData =
    result.evidence ||
    rawResult.matched_evidence ||
    rawResult.evidence_list ||
    [];

  // 3. Confidence Score Normalization
  const rawConfidence =
    result.confidence_score ??
    rawResult.confidence ??
    rawResult.score ??
    0;

  const confidenceValue =
    rawConfidence > 0 && rawConfidence <= 1
      ? Math.round(rawConfidence * 100)
      : Math.round(rawConfidence);

  // 4. Specs Resolution
  const category = req.category || rawResult.category || 'Security & Compliance';
  const priority = req.priority || rawResult.priority || 'Medium';
  const auditedDate = req.created_at || rawResult.created_at || rawResult.scanned_at
    ? new Date(req.created_at || rawResult.created_at || rawResult.scanned_at).toLocaleDateString()
    : 'Recently';

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div>
        <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: '16px' }}>
          <ArrowLeft size={16} />
          Back to Results
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span style={{ fontSize: '0.9rem', color: '#3b82f6', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BookOpen size={16} />
              {reqId}
            </span>
            <h2 style={{ marginTop: '4px' }}>{title}</h2>
          </div>
          <span
            className="badge-status"
            style={{
              fontSize: '1rem',
              padding: '6px 16px',
              borderRadius: '20px',
              ...statusStyle
            }}
          >
            {displayStatus}
          </span>
        </div>
      </div>

      <div className="grid-dash" style={{ gridTemplateColumns: '1.7fr 1fr' }}>
        {/* Left column: Description & Rationale */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Requirement Description */}
          <div className="glass-container">
            <h3 style={{ marginBottom: '14px', fontSize: '1.1rem' }}>Requirement Description</h3>
            <p style={{ color: '#d1d5db', fontSize: '1rem', lineHeight: '1.6' }}>{description}</p>
          </div>

          {/* Audit Rationale */}
          <div className="glass-container" style={{ borderLeft: '4px solid #3b82f6' }}>
            <h3 style={{ marginBottom: '14px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color="#3b82f6" />
              Audit Rationale
            </h3>
            <p style={{ color: '#d1d5db', fontSize: '0.95rem', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
              {rationale}
            </p>
          </div>

          {/* Code Evidence */}
          <div className="glass-container">
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Extracted Code Evidence</h3>
            <EvidenceViewer evidence={evidenceData} />
          </div>

        </div>

        {/* Right column: Specs & Confidence Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Audit Metadata */}
          <div className="glass-container">
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Specifications</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.92rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(75, 85, 99, 0.2)', paddingBottom: '8px' }}>
                <span style={{ color: '#9ca3af' }}>Category</span>
                <strong style={{ color: '#ffffff' }}>{category}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(75, 85, 99, 0.2)', paddingBottom: '8px' }}>
                <span style={{ color: '#9ca3af' }}>Priority</span>
                <strong style={{ color: '#ffffff' }}>{priority}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(75, 85, 99, 0.2)', paddingBottom: '8px' }}>
                <span style={{ color: '#9ca3af' }}>Verification Method</span>
                <strong style={{ color: '#ffffff' }}>Static analysis + LLM</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9ca3af' }}>Audited At</span>
                <strong style={{ color: '#ffffff' }}>{auditedDate}</strong>
              </div>
            </div>
          </div>

          {/* Confidence Score Widget */}
          <div className="glass-container" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(59, 130, 246, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #3b82f6',
              fontSize: '1.1rem',
              fontWeight: 700,
              color: '#ffffff'
            }}>
              {confidenceValue}%
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '0.95rem' }}>Auditor Confidence</strong>
              <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Probability score matching findings context.</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};