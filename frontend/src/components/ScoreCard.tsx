import React from 'react';

interface ScoreCardProps {
  score: number;
  label?: string;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({ score, label = "Overall Compliance" }) => {
  // SVG Configs for circular progress
  const radius = 70;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreColor = (val: number) => {
    if (val >= 80) return '#10b981'; // Green
    if (val >= 50) return '#fbbf24'; // Yellow
    return '#ef4444'; // Red
  };

  return (
    <div className="glass-container score-widget" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h3 style={{ marginBottom: '20px', color: '#9ca3af', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</h3>
      <div className="score-circle-container">
        <svg className="score-circle-svg" width={radius * 2} height={radius * 2}>
          <circle
            className="score-circle-bg"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            className="score-circle-val"
            stroke={getScoreColor(score)}
            fill="transparent"
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className="score-text" style={{ textShadow: `0 0 15px ${getScoreColor(score)}33` }}>
          {score}%
        </div>
      </div>
      <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>
        {score >= 80 ? 'Highly Compliant' : score >= 50 ? 'Needs Improvement' : 'Critically Non-Compliant'}
      </p>
    </div>
  );
};
