import { readFileSync, readdirSync, statSync } from 'fs';
import { basename, extname, join, resolve } from 'path';
import { GherkinParser, ParsedFeature, ParsedScenario } from '../parser/gherkin-parser';

export interface TestCodeMapRequest {
  featurePath: string;
  appPath?: string;
  testPath?: string;
  changedFiles?: string[];
}

export interface TestCodeMapEntry {
  appFile: string;
  testFile: string;
  feature: string;
  scenario: string;
  score: number;
  confidence: 'high' | 'medium' | 'low';
  reasons: string[];
  tags: string[];
  line: number;
}

export interface TestCodeMapResult {
  timestamp: string;
  changedFiles: string[];
  entries: TestCodeMapEntry[];
  unmappedChangedFiles: string[];
  totalFeatures: number;
  totalScenarios: number;
}

const IGNORED_DIRECTORIES = new Set([
  '.git', '.github', 'node_modules', 'dist', 'build', 'target', 'coverage',
  'uploads', 'test-output', 'bin', 'obj',
]);

const SOURCE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.java', '.cs', '.py', '.css', '.scss',
  '.html', '.json', '.feature',
]);

const GENERIC_TOKENS = new Set([
  'about', 'after', 'again', 'also', 'before', 'click', 'could', 'create',
  'created', 'creating', 'data', 'display', 'does', 'enter', 'entered',
  'feature', 'file', 'from', 'given', 'have', 'into', 'make', 'made',
  'opens', 'page', 'should', 'shows', 'that', 'then', 'this', 'user',
  'using', 'when', 'where', 'with',
]);

export class TestCodeMapper {
  build(request: TestCodeMapRequest): TestCodeMapResult {
    const featureRoot = resolve(request.featurePath);
    const appRoot = request.appPath ? resolve(request.appPath) : undefined;
    const testRoot = request.testPath ? resolve(request.testPath) : undefined;
    const changedFiles = (request.changedFiles || []).map(file =>
      file.split(String.fromCharCode(92)).join('/')
    );

    const features = new GherkinParser().parseDirectory(featureRoot);
    const testFiles = testRoot
      ? this.collectFiles(testRoot)
      : this.collectFiles(featureRoot);
    const appFiles = appRoot
      ? this.collectFiles(appRoot).filter(file => !this.isTestFile(file))
      : [];

    const entries: TestCodeMapEntry[] = [];
    const testContents = testFiles
      .filter(file => !file.toLowerCase().endsWith('.feature'))
      .map(file => ({ file, content: this.readText(file) }));

    changedFiles.forEach(changedFile => {
      const normalizedChangedFile = changedFile.toLowerCase();
      const changedName = basename(changedFile).replace(extname(changedFile), '');
      const matchingAppFile = appFiles.find(file => {
        const normalizedAppFile = file.split(String.fromCharCode(92)).join('/').toLowerCase();
        return normalizedAppFile.endsWith(normalizedChangedFile) ||
          basename(file, extname(file)).toLowerCase() === changedName.toLowerCase();
      });

      if (!matchingAppFile) {
        return;
      }

      const appTokens = new Set(this.getMeaningfulTokens(
        `${changedName} ${this.readText(matchingAppFile)}`
      ));

      features.forEach(feature => {
        feature.scenarios.forEach(scenario => {
          const scenarioTokens = new Set(this.getMeaningfulTokens(
            this.getScenarioTokens(feature, scenario).join(' ')
          ));
          const appScenarioMatches = this.intersection(appTokens, scenarioTokens);

          if (appScenarioMatches.length === 0) {
            return;
          }

          testContents.forEach(({ file, content }) => {
            const testTokens = new Set(this.getMeaningfulTokens(content));
            const testScenarioMatches = this.intersection(testTokens, scenarioTokens);
            const appTestMatches = this.intersection(appTokens, testTokens);

            if (testScenarioMatches.length === 0 || appTestMatches.length === 0) {
              return;
            }

            const score =
              appScenarioMatches.length * 10 +
              testScenarioMatches.length * 5 +
              appTestMatches.length * 10;
            const reasons = [
              `${appScenarioMatches.length} changed-code term(s) matched the scenario`,
              `${testScenarioMatches.length} scenario term(s) matched test code`,
              `${appTestMatches.length} changed-code term(s) matched test code`,
            ];

            entries.push({
              appFile: changedFile,
              testFile: file.split(String.fromCharCode(92)).join('/'),
              feature: feature.feature,
              scenario: scenario.scenario,
              score,
              confidence: score >= 30 ? 'high' : 'medium',
              reasons,
              tags: scenario.tags,
              line: scenario.line,
            });
          });
        });
      });
    });

    const uniqueEntries = this.deduplicate(entries);
    const mappedChangedFiles = new Set(
      uniqueEntries.map(entry => entry.appFile).filter(Boolean)
    );
    const unmappedChangedFiles = changedFiles.filter(file =>
      !mappedChangedFiles.has(file)
    );

    return {
      timestamp: new Date().toISOString(),
      changedFiles,
      entries: uniqueEntries.sort((a, b) => b.score - a.score),
      unmappedChangedFiles,
      totalFeatures: features.length,
      totalScenarios: features.reduce((sum, feature) => sum + feature.scenarios.length, 0),
    };
  }

  private collectFiles(root: string): string[] {
    const files: string[] = [];

    const visit = (path: string) => {
      const stat = statSync(path);
      if (stat.isDirectory()) {
        readdirSync(path).forEach(entry => {
          if (!IGNORED_DIRECTORIES.has(entry)) {
            visit(join(path, entry));
          }
        });
      } else if (SOURCE_EXTENSIONS.has(extname(path).toLowerCase())) {
        files.push(path);
      }
    };

    if (statSync(root).isDirectory()) {
      visit(root);
    }
    return files;
  }

  private isTestFile(file: string): boolean {
    const normalized = file.split(String.fromCharCode(92)).join('/').toLowerCase();
    const parts = normalized.split('/');
    const fileName = parts[parts.length - 1];
    return fileName.endsWith('.feature') ||
      fileName.includes('.test.') ||
      fileName.includes('.spec.') ||
      parts.some(part =>
        ['__tests__', 'test', 'tests', 'spec', 'specs', 'steps', 'features'].includes(part)
      );
  }

  private getScenarioTokens(feature: ParsedFeature, scenario: ParsedScenario): string[] {
    const text = [
      feature.feature,
      scenario.scenario,
      ...scenario.steps,
      ...scenario.tags,
    ].join(' ');
    return this.normalizeTokens(text);
  }

  private normalizeTokens(text: string): string[] {
    return [...new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .split(' ')
        .filter(word => word.length >= 4)
    )];
  }

  private getMeaningfulTokens(text: string): string[] {
    const camelCaseExpanded = text.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    return this.normalizeTokens(camelCaseExpanded)
      .filter(token => !GENERIC_TOKENS.has(token));
  }

  private intersection(left: Set<string>, right: Set<string>): string[] {
    return [...left].filter(token => right.has(token));
  }

  private readText(file: string): string {
    return readFileSync(file, 'utf-8');
  }

  private deduplicate(entries: TestCodeMapEntry[]): TestCodeMapEntry[] {
    const map = new Map<string, TestCodeMapEntry>();
    entries.forEach(entry => {
      const key = `${entry.feature}|${entry.scenario}|${entry.testFile}`;
      const existing = map.get(key);
      if (!existing || entry.score > existing.score) {
        map.set(key, entry);
      }
    });
    return [...map.values()];
  }
}
