import * as Gherkin from '@cucumber/gherkin';
import * as Messages from '@cucumber/messages';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

export interface ParsedScenario {
  feature: string;
  scenario: string;
  steps: string[];
  tags: string[];
  line: number;
}

export interface ParsedFeature {
  fileName: string;
  feature: string;
  description: string;
  scenarios: ParsedScenario[];
  tags: string[];
}

export class GherkinParser {
  private uuidFn = Messages.IdGenerator.uuid();
  private builder = new Gherkin.AstBuilder(this.uuidFn);
  private matcher = new Gherkin.GherkinClassicTokenMatcher();

  parseFile(filePath: string): ParsedFeature | null {
    try {
      const content = readFileSync(filePath, 'utf-8');
      const parser = new Gherkin.Parser(this.builder, this.matcher);
      const gherkinDocument = parser.parse(content);

      if (!gherkinDocument.feature) {
        return null;
      }

      const feature = gherkinDocument.feature;
      const scenarios: ParsedScenario[] = [];

      for (const child of feature.children) {
        if (child.scenario) {
          const scenario = child.scenario;
          scenarios.push({
            feature: feature.name,
            scenario: scenario.name,
            steps: scenario.steps.map(s => `${s.keyword}${s.text}`),
            tags: scenario.tags.map(t => t.name),
            line: scenario.location.line,
          });
        } else if (child.background) {
          // Background steps could be included as context
        }
      }

      return {
        fileName: filePath,
        feature: feature.name,
        description: feature.description || '',
        scenarios,
        tags: feature.tags.map(t => t.name),
      };
    } catch (error) {
      console.error(`Error parsing ${filePath}:`, error);
      return null;
    }
  }

  parseDirectory(dirPath: string): ParsedFeature[] {
    const features: ParsedFeature[] = [];
    
    const processPath = (path: string) => {
      const stat = statSync(path);
      
      if (stat.isDirectory()) {
        const entries = readdirSync(path);
        entries.forEach(entry => processPath(join(path, entry)));
      } else if (path.endsWith('.feature')) {
        const parsed = this.parseFile(path);
        if (parsed) {
          features.push(parsed);
        }
      }
    };

    processPath(dirPath);
    return features;
  }
}
