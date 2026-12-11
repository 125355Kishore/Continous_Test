import { useState } from 'react';
import './AnalysisForm.css';

interface AnalysisFormProps {
  onAnalyse: (path: string, context: string, useMock: boolean) => void;
  loading: boolean;
}

export function AnalysisForm({ onAnalyse, loading }: AnalysisFormProps) {
  const [path, setPath] = useState('');
  const [context, setContext] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (path.trim() && context.trim()) {
      onAnalyse(path.trim(), context.trim(), false);
    }
  };

  return (
    <div className="analysis-form-container">
      <h2>Configure Analysis</h2>
      <form onSubmit={handleSubmit} className="analysis-form">
        <div className="form-group">
          <label htmlFor="path">Feature Files Path *</label>
          <input
            id="path"
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="e.g., C:\projects\demo-tests\features"
            required
            disabled={loading}
          />
          <small>Absolute path to directory containing .feature files</small>
        </div>

        <div className="form-group">
          <label htmlFor="context">New Requirement *</label>
          <textarea
            id="context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g., Recent changes to login functionality, new security requirements, API updates"
            rows={3}
            disabled={loading}
            required
          />
          <small>Describe the new requirements or changes that need test coverage analysis</small>
        </div>

        <button type="submit" className="submit-button" disabled={loading || !path.trim() || !context.trim()}>
          {loading ? 'Analysing...' : 'Analyse Coverage'}
        </button>
      </form>
    </div>
  );
}
