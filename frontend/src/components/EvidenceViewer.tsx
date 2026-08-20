import React from 'react';
import { EvidenceItem } from '../types';
import { FileCode, Tag } from 'lucide-react';

interface EvidenceViewerProps {
  evidence: EvidenceItem[];
}

export const EvidenceViewer: React.FC<EvidenceViewerProps> = ({ evidence }) => {
  if (!evidence || evidence.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280', border: '1px dashed var(--border-muted)', borderRadius: '8px' }}>
        No code evidence was registered for this requirement.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {evidence.map((item, idx) => (
        <div key={item.id || idx} className="code-editor">
          <div className="code-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileCode size={16} color="#3b82f6" />
              {item.file_path} {item.line_number ? `(Line ${item.line_number})` : ''}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
              <Tag size={12} />
              Match: <strong style={{ color: '#ffffff' }}>{item.match_type}</strong>
            </span>
          </div>
          <div className="code-body">
            {item.code_snippet ? item.code_snippet : '// Code contents unavailable.'}
          </div>
        </div>
      ))}
    </div>
  );
};
