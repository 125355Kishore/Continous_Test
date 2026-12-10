import { useState, useEffect } from 'react';
import { StatusResponse } from '../types';
import './StatusBanner.css';

export function StatusBanner() {
  const [status, setStatus] = useState<StatusResponse | null>(null);

  useEffect(() => {
    fetch('/api/analyse/status')
      .then(res => res.json())
      .then(setStatus)
      .catch(console.error);
  }, []);

  if (!status) return null;

  const isConfigured = status.openai === 'configured';

  return (
    <div className={`status-banner ${isConfigured ? 'configured' : 'not-configured'}`}>
      <span className="status-icon">{isConfigured ? '✓' : '⚠'}</span>
      <span>{status.message}</span>
    </div>
  );
}
