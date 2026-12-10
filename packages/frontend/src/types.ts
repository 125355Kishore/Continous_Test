export interface ImpactedTest {
  feature: string;
  scenario: string;
  reason: string;
  confidence: 'high' | 'medium' | 'low';
  tags: string[];
  automationType?: 'automated' | 'manual' | 'unknown';
}

export interface SuggestedScenario {
  feature: string;
  title: string;
  steps: string[];
  rationale: string;
  priority: 'high' | 'medium' | 'low';
  suggestedAutomationType?: 'automated' | 'manual';
}

export interface HeatmapCell {
  feature: string;
  requirement: string;
  coverage: 'full' | 'partial' | 'none' | 'impacted';
  score: number;
  details: string;
}

export interface AnalysisResult {
  timestamp: string;
  features: number;
  scenarios: number;
  impactedTests: ImpactedTest[];
  suggestedScenarios: SuggestedScenario[];
  heatmap: HeatmapCell[];
  automationStats: {
    totalAutomated: number;
    totalManual: number;
    impactedAutomated: number;
    impactedManual: number;
    suggestedAutomated: number;
    suggestedManual: number;
  };
  model: string;
  metadata?: {
    processingTime: number;
    tokenUsage?: number;
  };
}

export interface StatusResponse {
  status: string;
  openai: string;
  message: string;
}
