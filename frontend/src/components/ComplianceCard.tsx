import React from 'react';
import { ComplianceResult } from '../types';
import { ChevronRight } from 'lucide-react';

interface ComplianceCardProps {
  result: ComplianceResult;
  onViewDetails: () => void;
}

export const ComplianceCard: React.FC<ComplianceCardProps> = ({
  result,
  onViewDetails,
}) => {
  const rawResult = result as any;

  // 1. Normalize Status & Colors
  const rawStatus = (result.status || rawResult.compliance_status || '').toUpperCase().replace(/[\s-_]/g, '');

  let statusType = 'na';
  let displayStatus = result.status || 'Not-Applicable';

  if (rawStatus.includes('NON') || rawStatus === 'NONCOMPLIANT') {
    statusType = 'non';
    displayStatus = 'Non-Compliant';
  } else if (rawStatus.includes('PARTIAL') || rawStatus === 'PARTIALLYCOMPLIANT') {
    statusType = 'partial';
    displayStatus = 'Partially-Compliant';
  } else if (rawStatus.includes('FULL') || rawStatus === 'COMPLIANT') {
    statusType = 'compliant';
    displayStatus = 'Compliant';
  }

  // 2. Safe Req ID Resolution
  const reqId =
    result.requirement?.req_id ||
    rawResult.req_id ||
    rawResult.requirement_id_str ||
    (rawResult.requirement_id ? `REQ-${rawResult.requirement_id}` : `REQ-${result.id || 'N/A'}`);

  // 3. Fallback for Title / Text / Description
  const title =
    result.requirement?.title ||
    result.requirement?.text ||
    (result.requirement as any)?.description ||
    rawResult.requirement_title ||
    rawResult.requirement_text ||
    rawResult.title ||
    rawResult.description ||
    rawResult.rule_name ||
    'Requirement information unavailable';

  // 4. Fallback for Explanation / Rationale / Details
  const explanation =
    result.rationale ||
    rawResult.explanation ||
    rawResult.reason ||
    rawResult.details ||
    rawResult.analysis ||
    rawResult.matched_evidence ||
    'No explanation provided.';

  // 5. Confidence Score Calculation (handles both 0.0-1.0 and 0-100 formats)
  const rawConfidence =
    result.confidence_score ??
    rawResult.confidence ??
    rawResult.score ??
    0;

  const confidenceValue =
    rawConfidence > 0 && rawConfidence <= 1
      ? Math.round(rawConfidence * 100)
      : Math.round(rawConfidence);

  return (
    <div
      className="card-item"
      style={{
        borderLeft: `4px solid var(--status-${statusType})`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
        }}
      >
        <span
          style={{
            fontSize: '0.85rem',
            fontWeight: 600,
            color: '#3b82f6',
          }}
        >
          {reqId}
        </span>

        <span className={`badge-status badge-${statusType}`}>
          {displayStatus}
        </span>
      </div>

      <h4
        style={{
          fontSize: '1.05rem',
          marginBottom: '8px',
        }}
      >
        {title}
      </h4>

      <p
        style={{
          fontSize: '0.88rem',
          marginBottom: '12px',
          color: '#d1d5db',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {explanation}
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '16px',
          borderTop: '1px solid rgba(75, 85, 99, 0.2)',
          paddingTop: '12px',
        }}
      >
        <span
          style={{
            fontSize: '0.75rem',
            color: '#6b7280',
          }}
        >
          Confidence:{' '}
          <strong style={{ color: '#d1d5db' }}>
            {confidenceValue}%
          </strong>
        </span>

        <button
          onClick={onViewDetails}
          className="btn btn-secondary"
          style={{
            padding: '6px 12px',
            fontSize: '0.8rem',
            gap: '4px',
          }}
        >
          View Evidence
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};