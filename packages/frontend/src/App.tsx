import { useState } from 'react';
import { AnalysisForm } from './components/AnalysisForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { StatusBanner } from './components/StatusBanner';
import { AnalysisResult } from './types';
import './App.css';

function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handleAnalyse = async (path: string, context: string, useMock: boolean) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setStatusMessage('Initializing analysis...');

    try {
      // Stage 1: Parsing
      setStatusMessage('📁 Reading and parsing feature files...');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Stage 2: Analyzing
      setStatusMessage('🔍 Identifying test scenarios and coverage gaps...');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Stage 3: AI Analysis
      setStatusMessage('🤖 Analyzing with AI to generate insights...');
      
      const response = await fetch('/api/analyse/path', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ path, context, useMock }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
          throw new Error(errorData.error || `API returned ${response.status}: ${response.statusText}`);
        } catch (e) {
          throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }
      }

      // Stage 4: Processing Results
      setStatusMessage('📊 Processing results and generating heatmap...');
      await new Promise(resolve => setTimeout(resolve, 500));

      // Safely parse response with error handling
      let data;
      try {
        const responseText = await response.text();
        if (!responseText) {
          throw new Error('Empty response from server');
        }
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        throw new Error('Failed to parse analysis results: Invalid JSON response from server');
      }

      if (!data) {
        throw new Error('No analysis data returned');
      }

      setResult(data);
      setStatusMessage('');
    } catch (err) {
      console.error('Fetch error details:', err);
      setError((err as Error).message);
      setStatusMessage('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-logo">
          <img 
            src="https://www.genesys.com/media/meta-logo-Hexaware.png" 
            alt="Hexaware" 
            className="logo"
          />
        </div>
        <div className="header-content">
          <h1>Test Coverage Analyser</h1>
          <p>AI-Powered Analysis for Gherkin Feature Files</p>
        </div>
      </header>

      <StatusBanner />

      <main className="app-main">
        <AnalysisForm onAnalyse={handleAnalyse} loading={loading} />

        {error && (
          <div className="error-banner">
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading && (
          <div className="loading-banner">
            <div className="spinner"></div>
            <p className="status-message">{statusMessage}</p>
            <div className="progress-steps">
              <div className={`step ${statusMessage.includes('Reading') ? 'active' : statusMessage.includes('Identifying') || statusMessage.includes('Analyzing') || statusMessage.includes('Processing') ? 'complete' : ''}`}>
                <span className="step-number">1</span>
                <span className="step-label">Parse Files</span>
              </div>
              <div className={`step ${statusMessage.includes('Identifying') ? 'active' : statusMessage.includes('Analyzing') || statusMessage.includes('Processing') ? 'complete' : ''}`}>
                <span className="step-number">2</span>
                <span className="step-label">Identify Gaps</span>
              </div>
              <div className={`step ${statusMessage.includes('Analyzing with AI') ? 'active' : statusMessage.includes('Processing') ? 'complete' : ''}`}>
                <span className="step-number">3</span>
                <span className="step-label">AI Analysis</span>
              </div>
              <div className={`step ${statusMessage.includes('Processing') ? 'active' : ''}`}>
                <span className="step-number">4</span>
                <span className="step-label">Generate Results</span>
              </div>
            </div>
          </div>
        )}

        {result && !loading && <ResultsDisplay result={result} />}
      </main>

      <footer className="app-footer">
        <p>© 2025 Hexaware Limited. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
