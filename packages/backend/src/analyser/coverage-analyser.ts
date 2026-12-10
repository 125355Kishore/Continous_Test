import OpenAI, { AzureOpenAI } from 'openai';
import { ParsedFeature, ParsedScenario } from '../parser/gherkin-parser';

export interface AzureOpenAIConfig {
  apiKey: string;
  endpoint: string;
  apiVersion: string;
  deployment: string;
}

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
  score: number; // 0-100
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

export class CoverageAnalyser {
  private openai: AzureOpenAI | null = null;
  private deployment: string | null = null;
  private azureOpenAIApiVersion?: string;

  constructor(config?: AzureOpenAIConfig | 'mock') {
    if (!config || config === 'mock') {
      return;
    }

    const { baseEndpoint, deploymentName } = CoverageAnalyser.parseAzureEndpoint(config.endpoint);

    this.openai = new AzureOpenAI({
      apiKey: config.apiKey,
      endpoint: baseEndpoint,
      apiVersion: config.apiVersion,
      deployment: deploymentName || config.deployment,
    });
    this.deployment = deploymentName || config.deployment;
    this.azureOpenAIApiVersion = config.apiVersion;
  }

  async analyse(features: ParsedFeature[], context?: string): Promise<AnalysisResult> {
    const startTime = Date.now();
    
    // Build comprehensive prompt
    const prompt = this.buildAnalysisPrompt(features, context);

    try {
      if (!this.openai || !this.deployment) {
        throw new Error('Azure OpenAI client is not initialized');
      }

      const response = await this.openai.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: `You are a test automation expert analyzing Gherkin feature files. 
Your task is to:
1. Identify scenarios that may be impacted by recent changes or have coverage gaps
2. Suggest new test scenarios to improve coverage
3. Provide clear reasoning and confidence levels
4. Generate requirement traceability heatmap data
5. Analyze automation type (@automated vs @manual tags) and recommend automation strategy

Return your analysis in valid JSON format matching this structure:
{
  "impactedTests": [{"feature": "", "scenario": "", "reason": "", "confidence": "high|medium|low", "tags": [], "automationType": "automated|manual|unknown"}],
  "suggestedScenarios": [{"feature": "", "title": "", "steps": [], "rationale": "", "priority": "high|medium|low", "suggestedAutomationType": "automated|manual"}],
  "heatmap": [{"feature": "", "requirement": "extracted requirement", "coverage": "full|partial|none|impacted", "score": 0-100, "details": ""}]
}`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
        seed: 12345, // Fixed seed for more consistent outputs
      });

      const content = response.choices[0].message.content || '{}';
      const analysis = JSON.parse(content);

      // Calculate automation statistics
      const automationStats = this.calculateAutomationStats(
        features,
        analysis.impactedTests || [],
        analysis.suggestedScenarios || []
      );

      return {
        timestamp: new Date().toISOString(),
        features: features.length,
        scenarios: features.reduce((sum, f) => sum + f.scenarios.length, 0),
        impactedTests: analysis.impactedTests || [],
        suggestedScenarios: analysis.suggestedScenarios || [],
        heatmap: analysis.heatmap || [],
        automationStats,
        model: response.model,
        metadata: {
          processingTime: Date.now() - startTime,
          tokenUsage: response.usage?.total_tokens,
        },
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to analyse coverage: ' + (error as Error).message);
    }
  }

  private buildAnalysisPrompt(features: ParsedFeature[], context?: string): string {
    let prompt = `Analyze the following Gherkin feature files for test coverage:\n\n`;

    if (context) {
      prompt += `Context: ${context}\n\n`;
    }

    features.forEach(feature => {
      prompt += `Feature: ${feature.feature}\n`;
      if (feature.description) {
        prompt += `Description: ${feature.description}\n`;
      }
      if (feature.tags.length > 0) {
        prompt += `Tags: ${feature.tags.join(', ')}\n`;
      }
      prompt += `\nScenarios:\n`;
      feature.scenarios.forEach(scenario => {
        prompt += `  - ${scenario.scenario}`;
        if (scenario.tags.length > 0) {
          prompt += ` [${scenario.tags.join(', ')}]`;
        }
        prompt += `\n`;
        scenario.steps.forEach(step => {
          prompt += `    ${step}\n`;
        });
      });
      prompt += `\n`;
    });

    prompt += `\nProvide your analysis including:
1. Tests that may need attention (impacted, outdated, or with gaps)
2. New scenarios to improve coverage
3. Clear reasoning for each recommendation
4. Heatmap data showing requirement coverage across features:
   - Extract key requirements from the context
   - For each feature, assess coverage: full (80-100 score), partial (40-79), none (0-39), impacted (needs review)
   - Provide details explaining the coverage assessment`;

    return prompt;
  }

  private calculateAutomationStats(
    features: ParsedFeature[],
    impactedTests: ImpactedTest[],
    suggestedScenarios: SuggestedScenario[]
  ) {
    let totalAutomated = 0;
    let totalManual = 0;

    // Count automated vs manual scenarios from parsed features
    features.forEach(feature => {
      feature.scenarios.forEach(scenario => {
        if (scenario.tags.some(tag => tag.toLowerCase().includes('@automated'))) {
          totalAutomated++;
        } else if (scenario.tags.some(tag => tag.toLowerCase().includes('@manual'))) {
          totalManual++;
        }
      });
    });

    // Count impacted tests by type
    const impactedAutomated = impactedTests.filter(test => 
      test.automationType === 'automated' || 
      test.tags.some(tag => tag.toLowerCase().includes('@automated'))
    ).length;

    const impactedManual = impactedTests.filter(test => 
      test.automationType === 'manual' || 
      test.tags.some(tag => tag.toLowerCase().includes('@manual'))
    ).length;

    // Count suggested scenarios by type
    const suggestedAutomated = suggestedScenarios.filter(s => 
      s.suggestedAutomationType === 'automated'
    ).length;

    const suggestedManual = suggestedScenarios.filter(s => 
      s.suggestedAutomationType === 'manual'
    ).length;

    return {
      totalAutomated,
      totalManual,
      impactedAutomated,
      impactedManual,
      suggestedAutomated,
      suggestedManual,
    };
  }

  private static parseAzureEndpoint(url: string): { baseEndpoint: string; deploymentName: string | null } {
    try {
      const parsed = new URL(url);
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments.length >= 3 && segments[0] === 'openai' && segments[1] === 'deployments') {
        return {
          baseEndpoint: `${parsed.protocol}//${parsed.hostname}`,
          deploymentName: segments[2],
        };
      }
      return {
        baseEndpoint: `${parsed.protocol}//${parsed.hostname}`,
        deploymentName: null,
      };
    } catch {
      return {
        baseEndpoint: url,
        deploymentName: null,
      };
    }
  }

  // Mock mode for testing without API key
  async analyseMock(features: ParsedFeature[]): Promise<AnalysisResult> {
    const mockImpacted = [
      {
        feature: features[0]?.feature || 'Example Feature',
        scenario: features[0]?.scenarios[0]?.scenario || 'Example Scenario',
        reason: 'This scenario may need review due to recent changes',
        confidence: 'medium' as const,
        tags: features[0]?.scenarios[0]?.tags || [],
        automationType: 'automated' as const,
      },
    ];

    const mockSuggested = [
      {
        feature: features[0]?.feature || 'Example Feature',
        title: 'Test edge case with invalid input',
        steps: [
          'Given the system is ready',
          'When I provide invalid input',
          'Then I should see an error message',
        ],
        rationale: 'No existing scenario covers error handling for invalid input',
        priority: 'high' as const,
        suggestedAutomationType: 'automated' as const,
      },
    ];

    const automationStats = this.calculateAutomationStats(features, mockImpacted, mockSuggested);

    return {
      timestamp: new Date().toISOString(),
      features: features.length,
      scenarios: features.reduce((sum, f) => sum + f.scenarios.length, 0),
      impactedTests: mockImpacted,
      suggestedScenarios: mockSuggested,
      heatmap: features.slice(0, 5).map((f, i) => ({
        feature: f.feature,
        requirement: 'Security & Validation',
        coverage: ['full', 'partial', 'none', 'impacted'][i % 4] as any,
        score: [90, 60, 20, 75][i % 4],
        details: `${f.scenarios.length} scenarios covering this requirement`,
      })),
      automationStats,
      model: 'mock',
      metadata: {
        processingTime: 100,
      },
    };
  }
}
