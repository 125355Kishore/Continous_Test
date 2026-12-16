import { useState } from 'react';
import { AnalysisResult } from '../types';
import { CoverageHeatmap } from './CoverageHeatmap';
import './ResultsDisplay.css';

interface ResultsDisplayProps {
  result: AnalysisResult;
}

export function ResultsDisplay({ result }: ResultsDisplayProps) {
  const [activeTab, setActiveTab] = useState<'heatmap' | 'impacted' | 'suggested'>('heatmap');

  const automationStats = result.automationStats;
  const automationCoverage = automationStats.totalAutomated + automationStats.totalManual > 0
    ? Math.round((automationStats.totalAutomated / (automationStats.totalAutomated + automationStats.totalManual)) * 100)
    : 0;

  const exportResults = () => {
    const report = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(report);
    const exportFileDefaultName = `coverage-analysis-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;

    const linkElement = document.createElement('a');
    linkElement.href = downloadUrl;
    linkElement.download = exportFileDefaultName;
    document.body.appendChild(linkElement);
    try {
      linkElement.click();
    } finally {
      linkElement.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    }
  };

  const getConfidenceBadgeClass = (confidence: string) => {
    return `badge confidence-${confidence}`;
  };

  const getPriorityBadgeClass = (priority: string) => {
    return `badge priority-${priority}`;
  };

  return (
    <div className="results-container">
      <div className="results-header">
        <div>
          <h2>Analysis Results</h2>
          <div className="results-meta">
            <span>📊 {result.features} features</span>
            <span>🧪 {result.scenarios} scenarios</span>
            <span>🤖 {result.model}</span>
            <span>⏱️ {result.metadata?.processingTime}ms</span>
          </div>
        </div>
        <button onClick={exportResults} className="export-button">
          📥 Export JSON
        </button>
      </div>

      <div className="automation-overview">
        <h3>🤖 Automation Analysis</h3>
        <div className="automation-stats">
          <div className="stat-group">
            <div className="stat-title">Test Portfolio</div>
            <div className="stat-bars">
              <div className="stat-row">
                <span className="stat-label">🔧 Automated: {automationStats.totalAutomated}</span>
                <div className="bar-container">
                  <div className="bar automated" style={{ width: `${automationCoverage}%` }}></div>
                </div>
                <span className="stat-percent">{automationCoverage}%</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">📝 Manual: {automationStats.totalManual}</span>
                <div className="bar-container">
                  <div className="bar manual" style={{ width: `${100 - automationCoverage}%` }}></div>
                </div>
                <span className="stat-percent">{100 - automationCoverage}%</span>
              </div>
            </div>
          </div>

          <div className="stat-group">
            <div className="stat-title">Impacted Tests</div>
            <div className="impact-breakdown">
              <div className="impact-item automated">
                <span className="impact-icon">🔧</span>
                <div>
                  <div className="impact-count">{automationStats.impactedAutomated}</div>
                  <div className="impact-label">Automated</div>
                </div>
              </div>
              <div className="impact-item manual">
                <span className="impact-icon">📝</span>
                <div>
                  <div className="impact-count">{automationStats.impactedManual}</div>
                  <div className="impact-label">Manual</div>
                </div>
              </div>
            </div>
          </div>

          <div className="stat-group">
            <div className="stat-title">Recommended New Tests</div>
            <div className="impact-breakdown">
              <div className="impact-item automated">
                <span className="impact-icon">✨</span>
                <div>
                  <div className="impact-count">{automationStats.suggestedAutomated}</div>
                  <div className="impact-label">Automate</div>
                </div>
              </div>
              <div className="impact-item manual">
                <span className="impact-icon">🖊️</span>
                <div>
                  <div className="impact-count">{automationStats.suggestedManual}</div>
                  <div className="impact-label">Manual</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'heatmap' ? 'active' : ''}`}
          aria-pressed={activeTab === 'heatmap'}
          onClick={() => setActiveTab('heatmap')}
        >
          Coverage Heatmap
        </button>
        <button
          className={`tab ${activeTab === 'impacted' ? 'active' : ''}`}
          aria-pressed={activeTab === 'impacted'}
          onClick={() => setActiveTab('impacted')}
        >
          Impacted Tests ({result.impactedTests.length})
        </button>
        <button
          className={`tab ${activeTab === 'suggested' ? 'active' : ''}`}
          aria-pressed={activeTab === 'suggested'}
          onClick={() => setActiveTab('suggested')}
        >
          Suggested Scenarios ({result.suggestedScenarios.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'heatmap' && (
          <CoverageHeatmap data={result.heatmap} />
        )}

        {activeTab === 'impacted' && (
          <div className="impacted-tests">
            {result.impactedTests.length === 0 ? (
              <p className="empty-state">No impacted tests identified</p>
            ) : (
              result.impactedTests.map((test, index) => (
                <div key={index} className="test-card">
                  <div className="test-header">
                    <h3>{test.scenario}</h3>
                    <div className="test-badges">
                      {test.automationType && (
                        <span className={`badge automation-${test.automationType}`}>
                          {test.automationType === 'automated' ? '🔧' : '📝'} {test.automationType}
                        </span>
                      )}
                      <span className={getConfidenceBadgeClass(test.confidence)}>
                        {test.confidence}
                      </span>
                    </div>
                  </div>
                  <p className="feature-name">Feature: {test.feature}</p>
                  <p className="reason">{test.reason}</p>
                  {test.tags.length > 0 && (
                    <div className="tags">
                      {test.tags.map((tag, i) => (
                        <span key={i} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'suggested' && (
          <div className="suggested-scenarios">
            {result.suggestedScenarios.length === 0 ? (
              <p className="empty-state">No new scenarios suggested</p>
            ) : (
              result.suggestedScenarios.map((scenario, index) => (
                <div key={index} className="scenario-card">
                  <div className="scenario-header">
                    <h3>{scenario.title}</h3>
                    <div className="scenario-badges">
                      {scenario.suggestedAutomationType && (
                        <span className={`badge automation-${scenario.suggestedAutomationType}`}>
                          {scenario.suggestedAutomationType === 'automated' ? '🔧' : '📝'} {scenario.suggestedAutomationType}
                        </span>
                      )}
                      <span className={getPriorityBadgeClass(scenario.priority)}>
                        {scenario.priority}
                      </span>
                    </div>
                  </div>
                  <p className="feature-name">Feature: {scenario.feature}</p>
                  <div className="steps">
                    <strong>Steps:</strong>
                    <ol>
                      {scenario.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  <p className="rationale"><strong>Rationale:</strong> {scenario.rationale}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
