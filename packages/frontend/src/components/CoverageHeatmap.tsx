import { HeatmapCell } from '../types';
import './CoverageHeatmap.css';

interface CoverageHeatmapProps {
  data: HeatmapCell[];
}

export function CoverageHeatmap({ data }: CoverageHeatmapProps) {
  if (!data || data.length === 0) {
    return (
      <div className="heatmap-empty">
        <p>No heatmap data available</p>
      </div>
    );
  }

  // Group by requirement
  const requirements = Array.from(new Set(data.map(d => d.requirement)));
  const features = Array.from(new Set(data.map(d => d.feature)));

  const getCoverageClass = (coverage: string) => {
    return `heatmap-cell coverage-${coverage}`;
  };

  const getCoverageLabel = (coverage: string) => {
    switch (coverage) {
      case 'full': return 'Fully Covered';
      case 'partial': return 'Partially Covered';
      case 'none': return 'Not Covered';
      case 'impacted': return 'Needs Review';
      default: return coverage;
    }
  };

  return (
    <div className="heatmap-container">
      <h3>Requirement Traceability Heatmap</h3>
      <div className="heatmap-legend">
        <div className="legend-item">
          <span className="legend-box coverage-full"></span>
          <span>Fully Covered (80-100%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-box coverage-partial"></span>
          <span>Partially Covered (40-79%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-box coverage-none"></span>
          <span>Not Covered (0-39%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-box coverage-impacted"></span>
          <span>Needs Review</span>
        </div>
      </div>

      <div className="heatmap-scroll">
        <table className="heatmap-table">
          <thead>
            <tr>
              <th className="feature-header">Feature / Requirement</th>
              {requirements.map((req, i) => (
                <th key={i} className="requirement-header">
                  {req}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((feature, fIdx) => (
              <tr key={fIdx}>
                <td className="feature-name">{feature}</td>
                {requirements.map((req, rIdx) => {
                  const cell = data.find(d => d.feature === feature && d.requirement === req);
                  if (cell) {
                    return (
                      <td
                        key={rIdx}
                        className={getCoverageClass(cell.coverage)}
                        title={`${getCoverageLabel(cell.coverage)}\nScore: ${cell.score}%\n${cell.details}`}
                      >
                        <div className="cell-content">
                          <span className="score">{cell.score}%</span>
                          <span className="coverage-label">{cell.coverage}</span>
                        </div>
                      </td>
                    );
                  }
                  return <td key={rIdx} className="heatmap-cell coverage-empty">-</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="heatmap-insights">
        <h4>Key Insights</h4>
        <ul>
          <li>
            <strong>Full Coverage:</strong> {data.filter(d => d.coverage === 'full').length} feature-requirement combinations
          </li>
          <li>
            <strong>Partial Coverage:</strong> {data.filter(d => d.coverage === 'partial').length} areas need enhancement
          </li>
          <li>
            <strong>No Coverage:</strong> {data.filter(d => d.coverage === 'none').length} gaps identified
          </li>
          <li>
            <strong>Needs Review:</strong> {data.filter(d => d.coverage === 'impacted').length} impacted by changes
          </li>
        </ul>
      </div>
    </div>
  );
}
