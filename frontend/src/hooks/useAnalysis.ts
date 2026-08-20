import { useState } from 'react';
import { ComplianceRun } from '../types';

export const useAnalysis = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const execute = async (projectId: number | null): Promise<ComplianceRun | null> => {
    if (!projectId || isNaN(projectId)) {
      setError('Please select a valid target project first.');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8000/api/analysis/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_id: Number(projectId),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Analysis failed with status ${response.status}`);
      }

      const data: ComplianceRun = await response.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during scan.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, execute };
};