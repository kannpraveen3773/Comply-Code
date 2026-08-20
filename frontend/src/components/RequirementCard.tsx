import React from 'react';
import { Requirement } from '../types';
import { BookOpen } from 'lucide-react';

interface RequirementCardProps {
  requirement: Requirement;
  onClick?: () => void;
}

export const RequirementCard: React.FC<RequirementCardProps> = ({ requirement, onClick }) => {
  const getPriorityStyle = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'must': return { color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' };
      case 'should': return { color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)' };
      default: return { color: '#d1d5db', border: '1px solid rgba(107, 114, 128, 0.3)' };
    }
  };

  return (
    <div 
      className="card-item"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', position: 'relative', overflow: 'hidden' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <BookOpen size={14} />
          {requirement.req_id}
        </span>
        <span 
          style={{ 
            fontSize: '0.75rem', 
            fontWeight: 600, 
            padding: '2px 8px', 
            borderRadius: '4px',
            ...getPriorityStyle(requirement.priority)
          }}
        >
          {requirement.priority}
        </span>
      </div>
      <h4 style={{ fontSize: '1rem', marginBottom: '8px' }}>{requirement.title}</h4>
      <p style={{ fontSize: '0.85rem', color: '#9ca3af', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {requirement.text}
      </p>
      <div style={{ marginTop: '12px', fontSize: '0.75rem', color: '#6b7280' }}>
        Category: <strong style={{ color: '#9ca3af' }}>{requirement.category}</strong>
      </div>
    </div>
  );
};
