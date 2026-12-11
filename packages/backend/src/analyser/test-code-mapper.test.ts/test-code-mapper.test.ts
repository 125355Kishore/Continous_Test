import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { TestCodeMapper } from './test-code-mapper';

describe('TestCodeMapper', () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'test-code-map-'));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('maps a changed source file to a matching Gherkin scenario', () => {
    const features = join(root, 'features');
    const app = join(root, 'app');
    const tests = join(root, 'tests');
    mkdirSync(features);
    mkdirSync(app);
    mkdirSync(tests);

    writeFileSync(join(features, 'account.feature'), `
Feature: Account management
  Scenario: Create a person account
    Given the user opens account creation
    When the user creates a person account
    Then the account number is displayed
`);
    writeFileSync(join(app, 'AccountService.ts'), 'export class AccountService {}');
    writeFileSync(join(tests, 'AccountTest.java'), `
class AccountTest {
  void createPersonAccount() {
    // account number is displayed
  }
}
`);

    const result = new TestCodeMapper().build({
      featurePath: features,
      appPath: app,
      testPath: tests,
      changedFiles: ['app/AccountService.ts'],
    });

    expect(result.totalScenarios).toBe(1);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].scenario).toBe('Create a person account');
    expect(result.entries[0].testFile).toContain('AccountTest.java');
  });
});
